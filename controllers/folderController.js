import path from "node:path";
import { prisma } from "../lib/prisma.js";
import { supabase } from "../lib/supabase.js";
import { randomUUID } from "node:crypto";

async function postFolder(req, res) {
  const name = req.body.folderName;
  const userId = req.user.id;
  try {
    const folder = await prisma.folder.create({
      data: {
        name: name,
        userId: userId,
      },
    });
    res.redirect(`/folder/${folder.id}`);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      errors: [{ msg: e.message || "Internal Server Error" }],
    });
  }
}

async function getFolder(req, res) {
  const authCheck = req.isAuthenticated();
  const id = req.params.id;
  const folder = await prisma.folder.findFirst({
    where: { id: Number(id) },
  });

  const files = await prisma.file.findMany({
    where: { folderId: Number(id) },
  });

  const filesWithExtension = files.map((file) => ({
    ...file,
    extension: path.extname(file.fileName).toLocaleLowerCase(),
  }));

  res.render("folder", {
    files: filesWithExtension,
    folder: folder,
    authenticatedUser: authCheck,
  });
}

async function postFile(req, res) {
  try {
    const uniqueFileName = `${Date.now()}-${req.file.originalname}`;
    const folderId = Number(req.params.id);
    const storagePath = `user-${req.user.id}/folder-${folderId}/${uniqueFileName}`;
    const detectedFileType = req.detectedFileType;

    const { data, error } = await supabase.storage
      .from("noogle-files")
      .upload(storagePath, req.file.buffer, {
        contentType: detectedFileType.mime,
      });

    if (error) throw error;

    const fileName = req.file.originalname;
    const size = req.file.size;
    const url = data.path;
    try {
      const file = await prisma.file.create({
        data: {
          fileName: fileName,
          size: size,
          storagePath: url,
          folderId: folderId,
        },
      });
    } catch (dbError) {
      try {
        const { data, error } = await supabase.storage
          .from("noogle-files")
          .remove([storagePath]);
        if (error) {
        }
      } catch (DBError) {
      }
      throw dbError;
    }

    res.redirect(`/folder/${folderId}`);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      errors: [{ msg: "Supabase Internal Server Error" }],
    });
  } finally {
    if (req.file) {
      req.file.buffer = null;
    }
  }
}

async function showFile(req, res) {
  const authCheck = req.isAuthenticated();
  const fileId = Number(req.params.fileId);
  const folderId = Number(req.params.id);
  const file = await prisma.file.findUnique({
    where: { id: fileId },
  });
  const extension = path.extname(file.fileName).toLocaleLowerCase();
  const fileSizeInMb = Math.floor((file.size / 1000000) * 100) / 100;
  const uploadedAt = file.uploadedAt;
  const date = uploadedAt.toDateString();

  res.render("file", {
    file: file,
    folderId: folderId,
    fileSize: fileSizeInMb,
    date: date,
    extension: extension,
    authenticatedUser: authCheck,
  });
}

async function downloadFile(req, res) {
  const fileId = Number(req.params.fileId);
  const file = await prisma.file.findUnique({
    where: {
      id: fileId,
    },
  });

  if (!file) {
    return res.status(404).send("File not found");
  }

  const { data, error } = await supabase.storage
    .from("noogle-files")
    .createSignedUrl(file.storagePath, 60, {
      download: true,
    });

  if (error) {
    console.error("Error creating signed URL:", error);
    return res.status(500).json({ error: "Failed to generate download link" });
  }

  return res.redirect(data.signedUrl);
}

async function deleteFile(req, res) {
  const fileId = Number(req.params.fileId);
  const folderId = Number(req.params.id);
  try {
    const file = await prisma.file.findUnique({
      where: { id: fileId },
    });

    if (!file) {
      return res.status(404).send("File not found");
    }

    const { data, error } = await supabase.storage
      .from("noogle-files")
      .remove([file.storagePath]);

    if (error) {
      console.error("Error deleting file from storage:", error);
      return res
        .status(500)
        .json({ error: "Failed to delete file from storage" });
    }

    try {
      await prisma.file.delete({
        where: { id: fileId },
      });
    } catch (error) {
      console.error("Error deleting file from DB:", error);
      return res.status(500).json({ error: "Failed to delete file from db" });
    }

    res.redirect(`/folder/${folderId}`);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      errors: [{ msg: "Internal Server Error" }],
    });
  }
}

async function renameFolder(req, res) {
  const folderId = Number(req.params.id);
  const folderName = req.body.renameFolderName;
  try {
    const updatedFolder = await prisma.folder.update({
      where: { id: folderId },
      data: { name: folderName },
    });
    res.redirect(`/folder/${updatedFolder.id}`);
  } catch (error) {
    console.error(err);
    res.status(500).json({
      errors: [{ msg: "Internal Server Error" }],
    });
  }
}

async function deleteFolder(req, res) {
  const folderId = Number(req.params.id);
  try {
    const folder = await prisma.folder.findUnique({
      where: { id: folderId },
      include: { file: { select: { storagePath: true } } },
    });

    if (!folder) {
      return res.status(404).send("Folder not found");
    }

    const storagePaths = folder?.file.map((f) => f.storagePath) ?? [];

    if (storagePaths.length !== 0) {
      const { data, error } = await supabase.storage
        .from("noogle-files")
        .remove(storagePaths);

      if (error) {
        console.error("Error deleting folder", error);
        return res.status(500).json({ error: "Failed to delete the folder" });
      }
    }

    try {
      await prisma.folder.delete({
        where: { id: folderId },
      });
    } catch (err) {
      return res
        .status(500)
        .json({ error: "Failed to delete the folder from database" });
    }

    res.redirect("/");
  } catch (err) {
    console.error(err);
    res.status(500).json({
      errors: [{ msg: "Internal Server Error while deleteing folder" }],
    });
  }
}

async function postShareData(req, res) {
  const folderId = Number(req.params.id);
  const duration = Number(req.body.time);
  const date = new Date();
  const token = randomUUID();
  const baseUrl = process.env.BASE_URL;

  date.setDate(date.getDate() + duration);


  try {
    const folder = await prisma.folder.update({
      where: { id: folderId },
      data: {
        expiryTime: date,
        token: token,
      },
    });
    res.status(200).json({ url: `${baseUrl}/share/${folder.token}` });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "failed to update folder data" });
  }
}

async function shareFolder(req, res) {
  const authCheck = req.isAuthenticated();

  const folder = req.folder;
  const folderId = folder.id;

  const files = await prisma.file.findMany({
    where: { folderId: folderId },
  });

  if (!files) {
    return res.status(404).json({ success: false, message: "files not found" });
  }

  const filesWithExtension = files.map((file) => ({
    ...file,
    extension: path.extname(file.fileName).toLocaleLowerCase(),
  }));

  res.render("sharedFolder", {
    files: filesWithExtension,
    folder: folder,
    authenticatedUser: authCheck,
  });
}

async function sharedFile(req, res) {
  const token = req.params.token;
  const fileId = Number(req.params.id);
  const folder = req.folder;
  const authCheck = req.isAuthenticated();

  const file = await prisma.file.findUnique({
    where: {
      id: fileId,
      folderId: folder.id,
    },
  });

  if (!file) {
    return res.status(404).json({ error: "file does not exist" });
  }

  const extension = path.extname(file.fileName).toLocaleLowerCase();
  const fileSizeInMb = Math.floor((file.size / 1000000) * 100) / 100;
  const uploadedAt = file.uploadedAt;
  const date = uploadedAt.toDateString();

  res.render("sharedFilePage", {
    file: file,
    fileSize: fileSizeInMb,
    date: date,
    extension: extension,
    token: token,
    authenticatedUser: authCheck,
  });
}

// async function  downloadSharedFile(req, res) {
//   const folder = req.folder;
//   const fileId = Number(req.params.fileId);
//   const file = await prisma.file.findUnique({
//     where: {
//       id: fileId,
//     },
//   });

//   if (!file) {
//     return res.status(404).send("File not found");
//   }
  
// }

export {
  postFolder,
  getFolder,
  postFile,
  showFile,
  downloadFile,
  deleteFile,
  renameFolder,
  deleteFolder,
  postShareData,
  shareFolder,
  sharedFile,
};
