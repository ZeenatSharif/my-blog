
const mongoose = require("mongoose");
require("dotenv").config();

const Article = require("./models/Article");

const articles = [
  {
    category: "Technology",
    title: "The Future of Artificial Intelligence in Everyday Life",
    excerpt: "How intelligent tools are changing the way we work, learn and experience the world.",
    author: "Sarah Ahmed",
    date: "December 12, 2026",
    read: "6 min read",
    color: "purple",
    content: [
      "Artificial intelligence is becoming an important part of our everyday lives. From digital assistants to learning platforms, intelligent tools are helping people complete tasks and discover new possibilities.",
      "One of the most exciting areas is education. AI-powered tools can help learners understand difficult topics, practise new skills and explore information at their own pace.",
      "However, technology works best when people use it thoughtfully. Human creativity, critical thinking and decision-making remain essential.",
      "As AI continues to develop, the future will depend on how responsibly we use these tools to solve problems and improve everyday experiences."
    ]
  },
  {
    category: "Lifestyle",
    title: "Creating a Life That Feels Less Rushed",
    excerpt: "Small habits that can make your everyday routine more meaningful.",
    author: "Ayesha Khan",
    date: "December 10, 2026",
    read: "4 min read",
    color: "orange",
    content: [
      "Modern life can sometimes feel like a never-ending list of tasks. Between responsibilities and everyday commitments, it is easy to forget to make time for the things that matter.",
      "A more balanced routine often begins with small changes. Planning your day, taking short breaks and focusing on one task at a time can make everyday activities feel more manageable.",
      "You do not need a perfect schedule. What matters is creating habits that support your priorities and give you room to enjoy ordinary moments."
    ]
  },
  {
    category: "Education",
    title: "Why Learning Never Really Stops",
    excerpt: "A fresh perspective on building skills and staying curious.",
    author: "Zara Malik",
    date: "December 08, 2026",
    read: "5 min read",
    color: "blue",
    content: [
      "Learning is not limited to classrooms or textbooks. Every new experience gives us an opportunity to understand something we did not know before.",
      "The world continues to change, and developing new skills helps us adapt. Reading, practising, asking questions and exploring different subjects are all valuable ways to keep learning.",
      "The most important part of learning is curiosity. When we remain open to new ideas, even small everyday experiences can teach us something meaningful."
    ]
  },
  {
    category: "Technology",
    title: "A Beginner's Guide to the Digital World",
    excerpt: "Understanding the technologies shaping our connected lives.",
    author: "Ali Hassan",
    date: "December 05, 2026",
    read: "7 min read",
    color: "green",
    content: [
      "Digital technology influences how we communicate, study, work and share information. Understanding its basic concepts can make the online world easier to navigate.",
      "The internet connects devices and services across the world. Websites, applications and cloud platforms allow people to access information and collaborate from different locations.",
      "Developing digital awareness also means learning about privacy, security and responsible online behaviour. These skills help people make better decisions while using technology."
    ]
  },
  {
    category: "Creativity",
    title: "Finding Inspiration in Ordinary Things",
    excerpt: "Why the best creative ideas often begin with simple observations.",
    author: "Maya Noor",
    date: "December 02, 2026",
    read: "3 min read",
    color: "pink",
    content: [
      "Creative ideas do not always arrive during special moments. Sometimes inspiration begins with an ordinary conversation, a familiar place or a small detail we have never noticed before.",
      "Paying attention to the world around us can help us see familiar things from a different perspective. Keeping notes and experimenting with ideas can also encourage creativity.",
      "Creativity grows through curiosity and practice. Give yourself permission to explore, make mistakes and try something new."
    ]
  },
  {
    category: "Lifestyle",
    title: "The Art of a Better Morning",
    excerpt: "A thoughtful morning routine can change the rhythm of your day.",
    author: "Hira Shah",
    date: "November 29, 2026",
    read: "4 min read",
    color: "yellow",
    content: [
      "The beginning of a day can influence how we approach the hours ahead. A calm and thoughtful morning routine can help create a sense of direction.",
      "Simple activities such as preparing for the day, having breakfast and reviewing your priorities can make mornings feel more organised.",
      "There is no single routine that works for everyone. The best approach is one that fits your schedule and helps you begin the day with clarity."
    ]
  }
];

async function seedArticles() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Article.deleteMany({});
    await Article.insertMany(articles);

    console.log("6 articles saved successfully!");

  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedArticles();
