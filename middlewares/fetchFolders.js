import { prisma } from "../lib/prisma.js";

export default async function fetchFolders(req, res, next){
    const id = req.user.id;
    const folders = await prisma.folder.findMany({
        where: {userId: id}
    })
    res.locals.folders = folders;
    next();
}