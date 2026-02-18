const { Router } = require("express");
const { User, Note } = require("../models/schema");
// const { StatusCodes } = require("../util/statusCodes");
const bcrypt = require("bcrypt");
const getPostContent = require("../lib/summarization");
const { summarize } = require("../lib/ai");

const router = Router();

/**
 * Create new note
 */
router.post("/create", async (req, res) => {
    const {title, content, labels} = req.body;
    try {
        if(!title || !content) {
            return res.status(400).json({
                success: false,
                reason: "Title or content missing"
            });
        }
        console.log("This is title: ", title);
        console.log("This is content: ", content);
        console.log("This is labels: ", labels);

        const user = await User.findOne({
            email: req.user.email
        });
        console.log("This is user: ", user);
        const newNote = await Note.create({
            title: title.trim(),
            content: content.trim(),
            labels,
            userId: user._id
    });
    
        return res.status(200).json({
            success: true,
            reason: "Created Note Successfully!",
            note: newNote
        });
    } catch (err) {
        console.log("[/create] error : ", err);
        return res.status(500).json({
            success: false,
            reason : "Some error occured, sorry!, Note not created"
        });
    }
})


/**
 * All the filetring will be done on this as well
 */
router.get("/notes", async (req, res) => {
    try {
        const user = await User.findOne({
            email: req.user.email
        });
        const notes = await Note.find({
            userId: user._id
        });

        console.log(`Notes from USER [${user.email}] is : `, notes);
        return res.status(200).json({
            success: true,
            reason: "Successfully fetched all the notes",
            notes
        })
    } catch (err) {
        console.log("[/create] error : ", err);
        return res.status(500).json({
            success: false,
            reason : "Some error occured, sorry!, Note not created"
        });
    }
})


router.post("/edit", async (req, res) => {
    try {
        const {id, updatedContent, labels, title} = req.body;
        const editedNote = await Note.findOneAndUpdate({
            _id: id
        },
        {
            content: updatedContent,
            labels,
            title
        });

        console.log("[/edit] Note ecited successfully: ", editedNote);
        return res.status(200).json({
            success: true,
            reason:`Note with id: [${id}] edited successfully`
        });
    } catch (err) {
        console.log("[/edit] error : ", err);
        return res.status(500).json({
            success: false,
            reason : "Some error occured, sorry!, Note not edited"
        });
    }
})


router.delete("/delete", async (req, res) => {
    try {
        const {id} = req.body;
        const deletedNote = await Note.deleteOne({
            _id: id
        });

        console.log("[/delete] Note deleted successfully: ", deletedNote);
        return res.status(200).json({
            success: true,
            reason:`Note with id: [${id}] deleted successfully`
        });
    } catch (err) {
        console.log("[/edit] error : ", err);
        return res.status(500).json({
            success: false,
            reason : "Some error occured, sorry!, Note not deleted"
        });
    }
})


// router.post("/summarize", async (req, res) => {
//      try {
//         const {id} = req.body;
//         const note = await Note.findOne({
//             _id: id
//         });

//         console.log("[/summarize] Note fetched successfully: ", note);

//         const contentToShow = await getPostContent(`Summarize the text below in 50 words, use bullet points: \n ${note.content}`);
//         const contentToShowActually = contentToShow?.toString().trim();

//         return res.status(200).json({
//             success: true,
//             reason:`Note with id: [${id}] deleted successfully`,
//             summarization: contentToShowActually
//         });
//     } catch (err) {
//         console.log(`the error in getting content from contentToShow is: ${err}`);
//         return res.status(500).json({
//             success: false,
//             reason : "Some error occured, sorry!, Note not deleted"
//         });
//     }
// })

router.post("/summarize", async (req, res) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        reason: "Note ID missing",
      });
    }

    const note = await Note.findOne({ _id: id });

    if (!note) {
      return res.status(404).json({
        success: false,
        reason: "Note not found",
      });
    }

    console.log("[/summarize] Running local AI summarization...");

    const summary = await summarize(note.content);

    return res.status(200).json({
      success: true,
      reason: "Summarized successfully",
      summarization: summary,
    });

  } catch (err) {
    console.error("[/summarize] Error:", err);
    return res.status(500).json({
      success: false,
      reason: "AI summarization failed",
    });
  }
});

module.exports = router;