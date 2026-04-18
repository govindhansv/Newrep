import { Configuration, OpenAIApi } from "openai";
import { NextApiRequest, NextApiResponse } from "next";

const configuration = new Configuration({
  apiKey: process.env.OPENAI_API_KEY!
});
const openai = new OpenAIApi(configuration);

export const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { title, description } = req.body;
  if (!title || !description) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const prompt = `Generate a structured PRD for a project titled "${title}" with the following description: "${description}".

The PRD should include:
1. Overview
2. Problem Statement
3. Goals & Objectives (at least 4)
4. Target Audience
5. Core Features (with user stories)

Format the output as a JSON object with these sections.
`;

  try {
    const response = await openai.createCompletion({
      model: 'text-davinci-003',
      prompt,
      max_tokens: 2000,
      temperature: 0.3
    });

    const generatedPrd = JSON.parse(response.data.choices[0].text);
    res.status(200).json(generatedPrd);
  } catch (error) {
    console.error('OpenAI API error:', error.message);
    res.status(500).json({ error: 'Failed to generate PRD' });
  }
};