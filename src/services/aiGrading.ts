import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export interface Question {
  id: number;
  text: string;
  points: number;
  type: 'essay' | 'short_answer' | 'multiple_choice';
  options?: string[];
  correctAnswer?: string;
  sampleAnswer?: string;
  guidance?: string;
}

export interface Answer {
  questionId: number;
  answer: string;
}

export interface GradingResult {
  questionId: number;
  score: number;
  maxScore: number;
  feedback: string;
}

export interface AIGradingResponse {
  totalScore: number;
  maxScore: number;
  percentage: number;
  results: GradingResult[];
  overallFeedback: string;
}

export async function gradeSubmission(
  questions: Question[],
  answers: Answer[],
  rubric?: string
): Promise<AIGradingResponse> {
  const maxScore = questions.reduce((sum, q) => sum + q.points, 0);
  
  const prompt = buildGradingPrompt(questions, answers, rubric);
  
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4.1-mini',
      messages: [
        {
          role: 'system',
          content: `You are an expert grader for a finance MBA course on "Applications of Advanced Derivatives and AI in Finance". 
Grade student submissions fairly and provide constructive feedback.
You must respond with valid JSON only, no markdown or additional text.`
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      response_format: { type: 'json_object' },
      max_completion_tokens: 2048,
    });

    const content = response.choices[0]?.message?.content || '{}';
    const parsed = JSON.parse(content);
    
    const rawResults: GradingResult[] = parsed.results || [];
    const results = rawResults.map(r => {
      const q = questions.find(qu => qu.id === r.questionId);
      const correctMax = q ? q.points : r.maxScore;
      const clampedScore = Math.min(Math.max(r.score, 0), correctMax);
      return { ...r, maxScore: correctMax, score: clampedScore };
    });
    const totalScore = results.reduce((sum, r) => sum + r.score, 0);
    
    return {
      totalScore,
      maxScore,
      percentage: maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0,
      results,
      overallFeedback: parsed.overallFeedback || 'Grading complete.'
    };
  } catch (error) {
    console.error('AI Grading error:', error);
    throw new Error('Failed to grade submission with AI');
  }
}

function buildGradingPrompt(questions: Question[], answers: Answer[], rubric?: string): string {
  let prompt = `Grade the following student submission for a finance course assignment.\n\n`;
  
  if (rubric) {
    prompt += `GRADING RUBRIC:\n${rubric}\n\n`;
  }
  
  prompt += `QUESTIONS AND ANSWERS:\n`;
  
  for (const question of questions) {
    const answer = answers.find(a => a.questionId === question.id);
    prompt += `\nQuestion ${question.id} (${question.points} points):\n`;
    prompt += `${question.text}\n`;
    
    if (question.type === 'multiple_choice' && question.options) {
      prompt += `Options: ${question.options.join(', ')}\n`;
      if (question.correctAnswer) {
        prompt += `Correct Answer: ${question.correctAnswer}\n`;
      }
    }
    
    if (question.sampleAnswer) {
      prompt += `Model/Sample Answer: ${question.sampleAnswer}\n`;
    }
    
    if (question.guidance) {
      prompt += `Grading Guidance: ${question.guidance}\n`;
    }
    
    prompt += `Student's Answer: ${answer?.answer || '(No answer provided)'}\n`;
  }
  
  prompt += `\nRespond with JSON in this exact format:
{
  "results": [
    {
      "questionId": 1,
      "score": <number between 0 and max points>,
      "maxScore": <max points for this question>,
      "feedback": "<specific feedback for this answer>"
    }
  ],
  "overallFeedback": "<general feedback on the submission>"
}`;
  
  return prompt;
}
