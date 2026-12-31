import { purgeOrphanMediaUploads } from "@/server/modules/media/lib/media-registry";

purgeOrphanMediaUploads()
  .then((r) => {
    console.log("purge-orphan-media", r);
    process.exit(0);
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });