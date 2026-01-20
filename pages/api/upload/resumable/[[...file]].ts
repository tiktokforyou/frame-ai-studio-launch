import { Server } from "@tus/server";
import { FileStore } from "@tus/file-store";
import type { NextApiRequest, NextApiResponse } from "next";
import path from "path";

// Define the uploads directory (root of the project + /uploads)
const UPLOAD_DIR = path.join(process.cwd(), "uploads");

// Initialize TUS Server with FileStore
// In production/Google Cloud, you would use @tus/gcs-store
const server = new Server({
    path: "/api/upload/resumable",
    datastore: new FileStore({
        directory: UPLOAD_DIR,
    }),
});

export const config = {
    api: {
        bodyParser: false, // TUS requires raw body stream
    },
};

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse
) {
    // TUS server 'handle' method expects IncomingMessage and ServerResponse
    // NextApiRequest/Response extend these in the Pages router, so it works directly.
    return server.handle(req, res);
}
