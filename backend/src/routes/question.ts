import express from 'express';
import Question from '../models/Question';
import Planet from '../models/Planet';
import { auth, AuthRequest } from '../middleware/auth';

const router = express.Router();

router.post('/', auth, async (req: AuthRequest, res) => {
  try {
    const { planetId, answererId, content } = req.body;

    const planet = await Planet.findById(planetId);
    if (!planet) {
      return res.status(404).json({ message: 'Planet not found' });
    }

    if (!planet.members.includes(req.userId as any)) {
      return res.status(403).json({ message: 'Not a member of this planet' });
    }

    if (!planet.answerers.includes(answererId)) {
      return res.status(400).json({ message: 'Selected user is not an answerer' });
    }

    const question = new Question({
      planet: planetId,
      asker: req.userId,
      answerer: answererId,
      content
    });
    await question.save();
    res.status(201).json(question);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/planet/:planetId', auth, async (req: AuthRequest, res) => {
  try {
    const questions = await Question.find({ planet: req.params.planetId })
      .populate('asker', 'username email')
      .populate('answerer', 'username email')
      .sort({ createdAt: -1 });
    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/asked', auth, async (req: AuthRequest, res) => {
  try {
    const questions = await Question.find({ asker: req.userId })
      .populate('planet', 'name')
      .populate('answerer', 'username email')
      .sort({ createdAt: -1 });
    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/received', auth, async (req: AuthRequest, res) => {
  try {
    const questions = await Question.find({ answerer: req.userId, answer: { $exists: false } })
      .populate('planet', 'name')
      .populate('asker', 'username email')
      .sort({ createdAt: -1 });
    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/planet/:planetId/received', auth, async (req: AuthRequest, res) => {
  try {
    const questions = await Question.find({
      planet: req.params.planetId,
      answerer: req.userId,
      answer: { $exists: false }
    })
      .populate('planet', 'name')
      .populate('asker', 'username email')
      .sort({ createdAt: -1 });
    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id/answer', auth, async (req: AuthRequest, res) => {
  try {
    const { answer } = req.body;
    const question = await Question.findById(req.params.id);

    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    if (question.answerer.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to answer this question' });
    }

    question.answer = answer;
    question.answeredAt = new Date();
    await question.save();
    res.json(question);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
