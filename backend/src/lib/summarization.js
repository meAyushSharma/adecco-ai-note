const { GoogleGenerativeAI } = require('@google/generative-ai');
const AI_MODEL = "gemini-2.5-flash";
const genAI = new GoogleGenerativeAI(process.env.AI_API_KEY);


const getPostContent = async (PROMPT) => {
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const result = await model.generateContent(PROMPT);
        const response = await result.response;
        const content = response.text();
  console.log(
    `the content from ai is::: \n ${content}`
  );
  return content;
};

module.exports = getPostContent;
