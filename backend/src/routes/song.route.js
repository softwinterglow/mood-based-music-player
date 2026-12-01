const express = require('express')
const multer = require('multer');
const uploadFile = require('../service/storage.service');
const router = express.Router();
const songModel = require("../model/song.model")
const upload = multer({storage:multer.memoryStorage()})

router.post("/songs", upload.single("audio"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "audio file is required" });
    }

    const fileData = await uploadFile(req.file);
    const audioUrl = fileData.url;

    if (!audioUrl) {
      return res.status(500).json({
        message: "Upload succeeded but no URL was returned",
      });
    }

    const song = await songModel.create({
      title: (req.body.title || '').trim(),
      artist: (req.body.artist || '').trim(),
      audio: audioUrl,
      mood: (req.body.mood || '').trim().toLowerCase(),
    });

    return res.status(200).json({
      message: "song created successfully",
      song,
      file: fileData,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "failed to upload song",
      error: error.message,
    });
  }
});

router.get("/songs",async(req,res)=>{
  try {
    const {mood} = req.query;

    if (!mood) {
      return res.status(400).json({ message: "mood query parameter is required", songs: [] });
    }

    // Case-insensitive match so "Happy", "happy", "HAPPY" all work
    const songs = await songModel.find({
        mood: { $regex: new RegExp(`^${mood}$`, 'i') }
    })

    res.status(200).json({
        message:"songs fetched successfully",
        songs
    })
  } catch (error) {
    console.error("GET /songs error:", error);
    res.status(500).json({ message: "failed to fetch songs", error: error.message, songs: [] });
  }
})

module.exports = router;