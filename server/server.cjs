const express = require("express");
const cors = require("cors");

//const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ===============================================
// ENVIRONMENT
// ===============================================

// Root project ki .env file load karega
const path = require("path");
const dotenv = require("dotenv");

dotenv.config({
  path: path.resolve(__dirname, "../.env"),
});

// ===============================================
// DATABASE / MODELS / MIDDLEWARE
// ===============================================

const connectDB = require("./config/db.cjs");

const User = require("./models/User.cjs");
const Team = require("./models/Team.cjs");
const Conversation = require("./models/Conversation.cjs");

const authMiddleware = require(
  "./middleware/authMiddleware.cjs"
);

// ===============================================
// APP
// ===============================================

const app = express();

// ===============================================
// DATABASE CONNECT
// ===============================================

connectDB();

// ===============================================
// MIDDLEWARE
// ===============================================

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());

// ===============================================
// CONSTANTS
// ===============================================

const PORT = process.env.PORT || 5000;

const MAX_TEAM_MEMBERS = 10;

// ===============================================
// HELPER FUNCTIONS
// ===============================================

function createToken(userId) {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing");
  }

  return jwt.sign(
    {
      userId: userId.toString(),
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );
}

function getAvatar(name) {
  if (!name) return "?";

  return name
    .trim()
    .charAt(0)
    .toUpperCase();
}

// ===============================================
// FIND TEAM OF CURRENT USER
// OWNER OR MEMBER
// ===============================================

async function findUserTeam(userId) {
  return await Team.findOne({
    $or: [
      {
        owner: userId,
      },
      {
        "members.user": userId,
      },
    ],
  });
}

// ===============================================
// CHECK TEAM ADMIN
// ===============================================

function getCurrentMember(team, userId) {
  return team.members.find((member) => {
    if (!member.user) return false;

    return (
      member.user.toString() ===
      userId.toString()
    );
  });
}

function isOwner(team, userId) {
  return (
    team.owner.toString() ===
    userId.toString()
  );
}

function isAdminOrOwner(team, userId) {
  if (isOwner(team, userId)) {
    return true;
  }

  const member = getCurrentMember(
    team,
    userId
  );

  return member?.role === "Admin";
}

// ===============================================
// HOME
// ===============================================

app.get("/", (req, res) => {
  res.json({
    message:
      "NeuroDesk AI Server is running 🚀",
  });
});

// ===============================================
// TEST API
// ===============================================

app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message:
      "API is working successfully ✅",
  });
});

// ===============================================
// SIGNUP
// ===============================================

app.post(
  "/api/auth/signup",
  async (req, res) => {
    try {
      const {
        name,
        email,
        password,
      } = req.body;

      // -------------------------------
      // VALIDATION
      // -------------------------------

      if (
        !name ||
        !email ||
        !password
      ) {
        return res.status(400).json({
          error:
            "Name, email and password are required.",
        });
      }

      const cleanName =
        name.trim();

      const cleanEmail =
        email
          .trim()
          .toLowerCase();

      if (cleanName.length < 2) {
        return res.status(400).json({
          error:
            "Name must be at least 2 characters.",
        });
      }

      if (password.length < 6) {
        return res.status(400).json({
          error:
            "Password must be at least 6 characters.",
        });
      }

      // -------------------------------
      // CHECK USER
      // -------------------------------

      const existingUser =
        await User.findOne({
          email: cleanEmail,
        });

      if (existingUser) {
        return res.status(409).json({
          error:
            "User already exists. Please login.",
        });
      }

      // -------------------------------
      // HASH PASSWORD
      // -------------------------------

      const hashedPassword =
        await bcrypt.hash(
          password,
          10
        );

      // -------------------------------
      // CREATE USER
      // -------------------------------

      const user =
        await User.create({
          name: cleanName,
          email: cleanEmail,
          password: hashedPassword,

          role: "Owner",

          avatar:
            getAvatar(cleanName),
        });

      // =============================================
      // CHECK IF THIS EMAIL WAS ALREADY INVITED
      // =============================================

      const existingTeam =
        await Team.findOne({
          "members.email": cleanEmail,
        });

      let team;

      if (existingTeam) {
        // User was previously added by owner
        team = existingTeam;

        const member =
          team.members.find(
            (item) =>
              item.email === cleanEmail
          );

        if (member) {
          member.user = user._id;

          member.name =
            cleanName;

          member.avatar =
            getAvatar(cleanName);

          member.status =
            "Active";
        }

        await team.save();

        // User role according to team
        user.role =
          member?.role || "Member";

        await user.save();
      } else {
        // =========================================
        // NEW OWNER + NEW TEAM
        // =========================================

        team =
          await Team.create({
            name:
              `${cleanName}'s Team`,

            owner:
              user._id,

            members: [
              {
                user:
                  user._id,

                name:
                  cleanName,

                email:
                  cleanEmail,

                role:
                  "Owner",

                status:
                  "Active",

                avatar:
                  getAvatar(cleanName),
              },
            ],
          });
      }

      // -------------------------------
      // CREATE TOKEN
      // -------------------------------

      const token =
        createToken(user._id);

      console.log(
        "✅ New user created:",
        cleanEmail
      );

      res.status(201).json({
        success: true,

        message:
          "Account created successfully.",

        token,

        user: {
          id:
            user._id,

          name:
            user.name,

          email:
            user.email,

          role:
            user.role,

          avatar:
            user.avatar,
        },

        team: {
          id:
            team._id,

          name:
            team.name,
        },
      });

    } catch (error) {
      console.error(
        "❌ Signup Error:",
        error
      );

      res.status(500).json({
        error:
          error.message ||
          "Failed to create account.",
      });
    }
  }
);

// ===============================================
// LOGIN
// ===============================================

app.post(
  "/api/auth/login",
  async (req, res) => {
    try {
      const {
        email,
        password,
      } = req.body;

      // -------------------------------
      // VALIDATION
      // -------------------------------

      if (
        !email ||
        !password
      ) {
        return res.status(400).json({
          error:
            "Email and password are required.",
        });
      }

      const cleanEmail =
        email
          .trim()
          .toLowerCase();

      // -------------------------------
      // FIND USER
      // -------------------------------

      const user =
        await User.findOne({
          email: cleanEmail,
        });

      if (!user) {
        return res.status(401).json({
          error:
            "Invalid email or password.",
        });
      }

      // -------------------------------
      // CHECK PASSWORD
      // -------------------------------

      const passwordCorrect =
        await bcrypt.compare(
          password,
          user.password
        );

      if (!passwordCorrect) {
        return res.status(401).json({
          error:
            "Invalid email or password.",
        });
      }

      // -------------------------------
      // GENERATE TOKEN
      // -------------------------------

      const token =
        createToken(user._id);

      console.log(
        "🔐 User logged in:",
        user.email
      );

      res.json({
        success: true,

        message:
          "Login successful.",

        token,

        user: {
          id:
            user._id,

          name:
            user.name,

          email:
            user.email,

          role:
            user.role,

          avatar:
            user.avatar,
        },
      });

    } catch (error) {
      console.error(
        "❌ Login Error:",
        error
      );

      res.status(500).json({
        error:
          error.message ||
          "Login failed.",
      });
    }
  }
);

// ===============================================
// CURRENT USER
// ===============================================

app.get(
  "/api/auth/me",

  authMiddleware,

  async (req, res) => {
    try {
      const user =
        await User.findById(
          req.userId
        ).select("-password");

      if (!user) {
        return res.status(404).json({
          error:
            "User not found.",
        });
      }

      res.json({
        success: true,

        user: {
          id:
            user._id,

          name:
            user.name,

          email:
            user.email,

          role:
            user.role,

          avatar:
            user.avatar,
        },
      });

    } catch (error) {
      console.error(
        "❌ Current User Error:",
        error
      );

      res.status(500).json({
        error:
          "Failed to get current user.",
      });
    }
  }
);

// ===============================================
// GET CURRENT USER TEAM
// OWNER + ADMIN + MEMBER
// ===============================================

app.get(
  "/api/team",

  authMiddleware,

  async (req, res) => {
    try {
      const team =
        await findUserTeam(
          req.userId
        );

      if (!team) {
        return res.status(404).json({
          error:
            "Team not found.",
        });
      }

      const currentMember =
        getCurrentMember(
          team,
          req.userId
        );

      res.json({
        success: true,

        team: {
          id:
            team._id,

          name:
            team.name,

          owner:
            team.owner,

          members:
            team.members,

          currentUserRole:
            isOwner(
              team,
              req.userId
            )
              ? "Owner"
              : currentMember?.role ||
                "Member",

          canManageTeam:
            isAdminOrOwner(
              team,
              req.userId
            ),
        },
      });

    } catch (error) {
      console.error(
        "❌ Get Team Error:",
        error
      );

      res.status(500).json({
        error:
          "Failed to load team.",
      });
    }
  }
);

// ===============================================
// ADD TEAM MEMBER
// OWNER / ADMIN
// MAXIMUM 10 MEMBERS
// ===============================================

app.post(
  "/api/team",

  authMiddleware,

  async (req, res) => {
    try {
      const {
        name,
        email,
        role = "Member",
      } = req.body;

      if (
        !name ||
        !email
      ) {
        return res.status(400).json({
          error:
            "Name and email are required.",
        });
      }

      const team =
        await findUserTeam(
          req.userId
        );

      if (!team) {
        return res.status(404).json({
          error:
            "Team not found.",
        });
      }

      // Only Owner/Admin
      if (
        !isAdminOrOwner(
          team,
          req.userId
        )
      ) {
        return res.status(403).json({
          error:
            "Only Owner or Admin can add members.",
        });
      }

      // Maximum 10 total members
      if (
        team.members.length >=
        MAX_TEAM_MEMBERS
      ) {
        return res.status(400).json({
          error:
            "Maximum 10 members allowed in one team.",
        });
      }

      const cleanName =
        name.trim();

      const cleanEmail =
        email
          .trim()
          .toLowerCase();

      // Duplicate in same team
      const alreadyMember =
        team.members.some(
          (member) =>
            member.email ===
            cleanEmail
        );

      if (alreadyMember) {
        return res.status(409).json({
          error:
            "This email is already in the team.",
        });
      }

      // Check registered user
      const registeredUser =
        await User.findOne({
          email: cleanEmail,
        });

      // Check if registered user belongs to another team
      if (registeredUser) {
        const otherTeam =
          await Team.findOne({
            $or: [
              {
                owner:
                  registeredUser._id,
              },
              {
                "members.user":
                  registeredUser._id,
              },
            ],
          });

        if (
          otherTeam &&
          otherTeam._id.toString() !==
            team._id.toString()
        ) {
          return res.status(409).json({
            error:
              "This user already belongs to another team.",
          });
        }
      }

      const newMember = {
        user:
          registeredUser
            ? registeredUser._id
            : null,

        name:
          registeredUser?.name ||
          cleanName,

        email:
          cleanEmail,

        role:
          role === "Admin"
            ? "Admin"
            : "Member",

        status:
          registeredUser
            ? "Active"
            : "Pending",

        avatar:
          registeredUser?.avatar ||
          getAvatar(cleanName),
      };

      team.members.push(
        newMember
      );

      await team.save();

      // Update registered user role
      if (registeredUser) {
        registeredUser.role =
          newMember.role;

        await registeredUser.save();
      }

      const addedMember =
        team.members[
          team.members.length - 1
        ];

      console.log(
        "👥 Team member added:",
        cleanEmail
      );

      res.status(201).json({
        success: true,

        message:
          registeredUser
            ? "Registered user added to team."
            : "Member added. They can signup using this email.",

        member:
          addedMember,
      });

    } catch (error) {
      console.error(
        "❌ Add Member Error:",
        error
      );

      res.status(500).json({
        error:
          error.message ||
          "Failed to add team member.",
      });
    }
  }
);

// ===============================================
// CHANGE MEMBER ROLE
// OWNER ONLY
// ===============================================

app.put(
  "/api/team/:memberId/role",

  authMiddleware,

  async (req, res) => {
    try {
      const { role } =
        req.body;

      if (
        !["Admin", "Member"].includes(
          role
        )
      ) {
        return res.status(400).json({
          error:
            "Role must be Admin or Member.",
        });
      }

      const team =
        await findUserTeam(
          req.userId
        );

      if (!team) {
        return res.status(404).json({
          error:
            "Team not found.",
        });
      }

      // Only owner can change role
      if (
        !isOwner(
          team,
          req.userId
        )
      ) {
        return res.status(403).json({
          error:
            "Only Owner can change member roles.",
        });
      }

      const member =
        team.members.id(
          req.params.memberId
        );

      if (!member) {
        return res.status(404).json({
          error:
            "Member not found.",
        });
      }

      if (
        member.role === "Owner"
      ) {
        return res.status(403).json({
          error:
            "Owner role cannot be changed.",
        });
      }

      member.role = role;

      await team.save();

      // Update user's global role
      if (member.user) {
        await User.findByIdAndUpdate(
          member.user,
          {
            role: role,
          }
        );
      }

      res.json({
        success: true,

        message:
          "Member role updated successfully.",

        member,
      });

    } catch (error) {
      console.error(
        "❌ Role Update Error:",
        error
      );

      res.status(500).json({
        error:
          "Failed to update member role.",
      });
    }
  }
);

// ===============================================
// DELETE TEAM MEMBER
// OWNER OR ADMIN
// ===============================================

app.delete(
  "/api/team/:memberId",

  authMiddleware,

  async (req, res) => {
    try {
      const team =
        await findUserTeam(
          req.userId
        );

      if (!team) {
        return res.status(404).json({
          error:
            "Team not found.",
        });
      }

      if (
        !isAdminOrOwner(
          team,
          req.userId
        )
      ) {
        return res.status(403).json({
          error:
            "Only Owner or Admin can remove members.",
        });
      }

      const member =
        team.members.id(
          req.params.memberId
        );

      if (!member) {
        return res.status(404).json({
          error:
            "Member not found.",
        });
      }

      // Owner cannot be deleted
      if (
        member.role === "Owner"
      ) {
        return res.status(403).json({
          error:
            "Owner cannot be removed.",
        });
      }

      // Admin cannot delete another admin
      if (
        !isOwner(
          team,
          req.userId
        ) &&
        member.role === "Admin"
      ) {
        return res.status(403).json({
          error:
            "Admin cannot remove another Admin.",
        });
      }

      const removedUserId =
        member.user;

      member.deleteOne();

      await team.save();

      // If registered user exists,
      // change role back to Member
      if (removedUserId) {
        await User.findByIdAndUpdate(
          removedUserId,
          {
            role: "Member",
          }
        );
      }

      res.json({
        success: true,

        message:
          "Member removed successfully.",
      });

    } catch (error) {
      console.error(
        "❌ Delete Member Error:",
        error
      );

      res.status(500).json({
        error:
          "Failed to remove member.",
      });
    }
  }
);

// ===============================================
// AI CHAT
// ===============================================

// ===============================================
// CHAT HISTORY
// ===============================================

app.get("/api/chats", authMiddleware, async (req, res) => {
  try {
    const chats = await Conversation.find({ user: req.userId })
      .sort({ updatedAt: -1 })
      .lean();

    res.json({
      success: true,
      chats: chats.map((chat) => ({
        id: chat._id.toString(),
        title: chat.title || "New Chat",
        time: chat.updatedAt || chat.createdAt,
        messages: (chat.messages || []).map((msg) => ({
          id: msg._id?.toString() || `${Date.now()}-${Math.random()}`,
          sender: msg.sender,
          message: msg.message,
          createdAt: msg.createdAt,
        })),
      })),
    });
  } catch (error) {
    console.error("❌ Get chats error:", error);
    res.status(500).json({ error: "Failed to load chat history." });
  }
});

app.post("/api/chats", authMiddleware, async (req, res) => {
  try {
    const title =
      typeof req.body?.title === "string" && req.body.title.trim()
        ? req.body.title.trim()
        : "New Chat";

    const chat = await Conversation.create({
      user: req.userId,
      title,
      messages: [],
    });

    res.status(201).json({
      success: true,
      chat: {
        id: chat._id.toString(),
        title: chat.title,
        time: chat.updatedAt || chat.createdAt,
        messages: [],
      },
    });
  } catch (error) {
    console.error("❌ Create chat error:", error);
    res.status(500).json({ error: "Failed to create chat." });
  }
});

app.patch("/api/chats/:id", authMiddleware, async (req, res) => {
  try {
    const title =
      typeof req.body?.title === "string" ? req.body.title.trim() : "";

    if (!title) {
      return res.status(400).json({ error: "Chat title is required." });
    }

    const chat = await Conversation.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { $set: { title, updatedAt: new Date() } },
      { new: true }
    );

    if (!chat) {
      return res.status(404).json({ error: "Chat not found." });
    }

    res.json({ success: true, title: chat.title });
  } catch (error) {
    console.error("❌ Rename chat error:", error);
    res.status(500).json({ error: "Failed to rename chat." });
  }
});

app.delete("/api/chats/:id", authMiddleware, async (req, res) => {
  try {
    const deleted = await Conversation.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!deleted) {
      return res.status(404).json({ error: "Chat not found." });
    }

    res.json({ success: true });
  } catch (error) {
    console.error("❌ Delete chat error:", error);
    res.status(500).json({ error: "Failed to delete chat." });
  }
});

app.post(
  "/api/chat",

  authMiddleware,

  async (req, res) => {
    try {
      const {
        message,
        history = [],
        chatId = null,
      } = req.body;

      if (
        !message ||
        !message.trim()
      ) {
        return res.status(400).json({
          error:
            "Message is required.",
        });
      }

      if (
        !process.env.GEMINI_API_KEY
      ) {
        return res.status(500).json({
          error:
            "GEMINI_API_KEY is missing.",
        });
      }

      // =============================================
      // BUILD HISTORY
      // =============================================

      const usefulHistory =
        Array.isArray(history)
          ? history
              .filter(
                (item) =>
                  item &&
                  (
                    item.sender === "user" ||
                    item.sender === "ai"
                  ) &&
                  typeof item.message ===
                    "string" &&
                  item.message.trim()
              )
              .slice(-20)
          : [];

      let conversation = "";

      usefulHistory.forEach(
        (item) => {
          const role =
            item.sender === "user"
              ? "User"
              : "NeuroDesk AI";

          conversation +=
            `${role}: ${item.message.trim()}\n\n`;
        }
      );

      conversation +=
        `User: ${message.trim()}`;

      // =============================================
      // AI PROMPT
      // =============================================

      const prompt = `
You are NeuroDesk AI, a helpful AI assistant.

You are having a continuous conversation with the user.

Understand the latest user message using the previous conversation.

If the user asks a short follow-up such as:

"advantages"
"disadvantages"
"example"
"give me an example"
"why?"
"how?"
"benefits"
"features"
"explain this"

use the previous conversation to understand what they mean.

Do not unnecessarily ask:
"What topic are you talking about?"

For programming questions:
- Explain clearly.
- Give examples.
- Use readable code.
- Use proper Markdown code blocks.

For simple questions:
- Answer naturally.
- Keep the answer reasonably concise.

Conversation:

${conversation}

Answer ONLY the latest user message.
`;

      // =============================================
      // GEMINI API
      // =============================================

      const response =
        await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",

              "x-goog-api-key":
                process.env.GEMINI_API_KEY,
            },

            body: JSON.stringify({
              contents: [
                {
                  role: "user",

                  parts: [
                    {
                      text: prompt,
                    },
                  ],
                },
              ],
            }),
          }
        );

      const data =
        await response.json();

      // =============================================
      // GEMINI ERROR
      // =============================================

      if (!response.ok) {
        console.error(
          "❌ Gemini API Error:",
          data
        );

        return res
          .status(response.status)
          .json({
            error:
              data?.error?.message ||
              "Gemini API request failed.",
          });
      }

      // =============================================
      // GET AI RESPONSE
      // =============================================

      const reply =
        data?.candidates?.[0]
          ?.content?.parts?.[0]
          ?.text;

      if (!reply) {
        return res.status(500).json({
          error:
            "Gemini returned an empty response.",
        });
      }

      // =============================================
      // SAVE CHAT TO MONGODB
      // =============================================

      let savedChat = null;

      try {
        const userId = req.userId;
        const now = new Date();

        if (chatId) {
          savedChat = await Conversation.findOne({
            _id: chatId,
            user: userId,
          });
        }

        if (!savedChat) {
          savedChat = new Conversation({
            user: userId,
            title:
              message.trim().length > 50
                ? `${message.trim().slice(0, 50)}...`
                : message.trim(),
            messages: [],
          });
        }

        savedChat.messages.push(
          {
            sender: "user",
            message: message.trim(),
            createdAt: now,
          },
          {
            sender: "ai",
            message: reply.trim(),
            createdAt: now,
          }
        );

        savedChat.updatedAt = now;
        await savedChat.save();
      } catch (saveError) {
        console.error(
          "⚠️ Chat MongoDB save failed:",
          saveError.message
        );
      }

      console.log(
        "🤖 AI response received"
      );

      res.json({
        success: true,
        reply: reply.trim(),
        chatId: savedChat?._id?.toString() || chatId || null,
      });

    } catch (error) {
      console.error(
        "❌ AI Chat Server Error:",
        error
      );

      res.status(500).json({
        error:
          error.message ||
          "Something went wrong on the server.",
      });
    }
  }
);

// ===============================================
// SERVER START
// ===============================================

app.listen(
  PORT,
  () => {
    console.log("");
    console.log(
      "======================================="
    );

    console.log(
      "🚀 NeuroDesk AI Server Started"
    );

    console.log(
      `📍 http://localhost:${PORT}`
    );

    console.log(
      "======================================="
    );

    console.log("");
  }
);