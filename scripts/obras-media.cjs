// Run with Node and sharp installed after changing the images in data/obras.json.
const fs = require("node:fs/promises");
const path = require("node:path");
const sharp = require("sharp");
const works = require("../data/obras.json");

const root = path.resolve(__dirname, "..");
const output = path.join(root, "images/obras/web");
const media = {};

async function exportPhoto(src, work) {
    if (media[src]) return;
    const file = path.resolve(root, "obras", src);
    const photo = sharp(file).autoOrient();
    const { autoOrient: { width, height }, format } = await photo.metadata();
    const entry = media[src] = { width, height };
    const name = path.parse(file).name;
    const folder = path.join(output, work.id);
    await fs.mkdir(folder, { recursive: true });

    if (src === work.image) {
        const size = work.orientation === "horizontal" ? 1200 : 760;
        await photo.clone().resize({ width: size, withoutEnlargement: true })
            .webp({ quality: 86 }).toFile(path.join(folder, "capa.webp"));
        entry.thumbnail = `../images/obras/web/${work.id}/capa.webp`;
    }

    if (format === "webp") return;
    const { size } = await fs.stat(file);
    const full = await photo.webp({ quality: 92 }).toBuffer();
    if (full.length < size * .75 && size - full.length > 100000) {
        await fs.writeFile(path.join(folder, name + ".webp"), full);
        entry.full = `../images/obras/web/${work.id}/${name}.webp`;
    }
}

async function build() {
    for (const work of works) {
        if (work.hidden || !work.image) continue;
        await exportPhoto(work.image, work);
        for (const detail of work.details || []) {
            if (detail.type !== "video") await exportPhoto(detail.src || detail, work);
        }
    }
    await fs.writeFile(path.join(root, "data/obras-media.js"),
        "window.worksMedia = " + JSON.stringify(media, null, 2) + ";\n");
}

build().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
