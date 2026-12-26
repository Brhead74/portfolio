// PNG pictures are heavy for chat apps, so send a JPEG. sharp comes with Next.
export async function compress(image) {
  const png = Buffer.from(await image.arrayBuffer());
  try {
    const { default: sharp } = await import("sharp");
    return { type: "image/jpeg", data: await sharp(png).jpeg({ quality: 86, chromaSubsampling: "4:4:4" }).toBuffer() };
  } catch {
    return { type: "image/png", data: png };
  }
}
