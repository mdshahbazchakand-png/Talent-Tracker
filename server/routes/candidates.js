const router = require('express').Router();
const Candidate = require('../models/Candidate');
const Job = require('../models/Job');

const notFound = (res) => res.status(404).json({ message: 'Candidate not found' });

// GET /api/candidates?job=<id>&stage=Interview&search=ali
router.get('/', async (req, res) => {
  const { job, stage, search } = req.query;
  const filter = {};
  if (job) filter.job = job;
  if (stage) filter.stage = stage;
  if (search) {
    // Escape regex characters so user input is treated as plain text
    const safe = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.name = { $regex: safe, $options: 'i' };
  }
  res.json(await Candidate.find(filter).populate('job', 'title').sort('-createdAt'));
});

router.post('/', async (req, res) => {
  if (req.body?.job && !(await Job.exists({ _id: req.body.job }))) {
    return res.status(400).json({ message: 'Selected job does not exist' });
  }
  res.status(201).json(await Candidate.create(req.body));
});

router.put('/:id', async (req, res) => {
  if (req.body?.job && !(await Job.exists({ _id: req.body.job }))) {
    return res.status(400).json({ message: 'Selected job does not exist' });
  }
  const candidate = await Candidate.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!candidate) return notFound(res);
  res.json(candidate);
});

router.delete('/:id', async (req, res) => {
  if (!(await Candidate.findByIdAndDelete(req.params.id))) return notFound(res);
  res.status(204).end();
});

module.exports = router;
