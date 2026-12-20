import { prisma } from "../lib/prisma.js";

export default async function validateShareAccess(req, res, next) {
  const token = req.params.token;
  const now = new Date();

  const folder = await prisma.folder.findUnique({
    where: { token: token },
  });

  if (!folder) {
    return res
      .status(404)
      .json({ success: false, message: "Folder not found" });
  }

  const deadline = folder.expiryTime;

  if(deadline === null){
    return res.status(404).json({error: "link is invalid"});
  }

  if (now >= deadline) {
    return res.status(410).json({error: "The link has expired"});
  }

  req.folder = folder;

  next();
}
