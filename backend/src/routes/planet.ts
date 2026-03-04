import express from 'express';
import Planet from '../models/Planet';
import User from '../models/User';
import { auth, AuthRequest } from '../middleware/auth';

const router = express.Router();

router.get('/', auth, async (req: AuthRequest, res) => {
  try {
    const planets = await Planet.find()
      .populate('creator', 'username email')
      .populate('members', 'username email')
      .populate('answerers', 'username email')
      .sort({ createdAt: -1 });
    res.json(planets);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', auth, async (req: AuthRequest, res) => {
  try {
    const { name, description } = req.body;
    const planet = new Planet({
      name,
      description,
      creator: req.userId,
      members: [req.userId]
    });
    await planet.save();
    res.status(201).json(planet);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/created', auth, async (req: AuthRequest, res) => {
  try {
    const planets = await Planet.find({ creator: req.userId })
      .populate('creator', 'username email')
      .populate('members', 'username email')
      .populate('answerers', 'username email')
      .sort({ createdAt: -1 });
    res.json(planets);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/joined', auth, async (req: AuthRequest, res) => {
  try {
    const planets = await Planet.find({
      members: req.userId,
      creator: { $ne: req.userId }
    })
      .populate('creator', 'username email')
      .populate('members', 'username email')
      .populate('answerers', 'username email')
      .sort({ createdAt: -1 });
    res.json(planets);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/:id/join', auth, async (req: AuthRequest, res) => {
  try {
    const planet = await Planet.findById(req.params.id);
    if (!planet) {
      return res.status(404).json({ message: 'Planet not found' });
    }

    if (planet.members.includes(req.userId as any)) {
      return res.status(400).json({ message: 'Already a member' });
    }

    planet.members.push(req.userId as any);
    await planet.save();
    res.json(planet);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/:id/leave', auth, async (req: AuthRequest, res) => {
  try {
    const planet = await Planet.findById(req.params.id);
    if (!planet) {
      return res.status(404).json({ message: 'Planet not found' });
    }

    if (planet.creator.toString() === req.userId) {
      return res.status(400).json({ message: 'Creator cannot leave the planet' });
    }

    if (!planet.members.includes(req.userId as any)) {
      return res.status(400).json({ message: 'Not a member' });
    }

    planet.members = planet.members.filter(
      (memberId) => memberId.toString() !== req.userId
    );
    planet.answerers = planet.answerers.filter(
      (answererId) => answererId.toString() !== req.userId
    );
    await planet.save();
    res.json({ message: 'Left planet successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id/answerers', auth, async (req: AuthRequest, res) => {
  try {
    const { answererIds } = req.body;
    const planet = await Planet.findById(req.params.id);

    if (!planet) {
      return res.status(404).json({ message: 'Planet not found' });
    }

    if (planet.creator.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    planet.answerers = answererIds;
    await planet.save();
    res.json(planet);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id', auth, async (req: AuthRequest, res) => {
  try {
    const { name, description } = req.body;
    const planet = await Planet.findById(req.params.id);
    if (!planet) {
      return res.status(404).json({ message: 'Planet not found' });
    }
    if (planet.creator.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (name) planet.name = name;
    if (description) planet.description = description;
    await planet.save();
    res.json(planet);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', auth, async (req: AuthRequest, res) => {
  try {
    const planet = await Planet.findById(req.params.id);
    if (!planet) {
      return res.status(404).json({ message: 'Planet not found' });
    }
    if (planet.creator.toString() !== req.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await Planet.findByIdAndDelete(req.params.id);
    res.json({ message: 'Planet deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:id', auth, async (req: AuthRequest, res) => {
  try {
    const planet = await Planet.findById(req.params.id)
      .populate('creator', 'username email')
      .populate('members', 'username email')
      .populate('answerers', 'username email');

    if (!planet) {
      return res.status(404).json({ message: 'Planet not found' });
    }

    res.json(planet);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
