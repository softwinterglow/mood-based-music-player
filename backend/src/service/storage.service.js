const { ImageKit, toFile } = require('@imagekit/nodejs');

const client = new ImageKit({
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
});

async function uploadFile(file) {
  if (!file || !file.buffer) {
    throw new Error('A file buffer is required');
  }

  const uploadableFile = await toFile(file.buffer, file.originalname || 'music', {
    type: file.mimetype,
  });

  return client.files.upload({
    file: uploadableFile,
    fileName: file.originalname || 'music',
    folder:"moody-player-audio"
  });
}

module.exports = uploadFile;