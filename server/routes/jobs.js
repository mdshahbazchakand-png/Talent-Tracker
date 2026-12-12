const router = require('express').Router();
const Job = require('../models/Job');
const Candidate = require('../models/Candidate');

const notFound = (res) => res.status(404).json({ message: 'Job not found' });

router.get('/', async (req, res) => {
  res.json(await Job.find().sort('-createdAt'));
});

router.post('/', async (req, res) => {
  res.status(201).json(await Job.create(req.body));
});

router.put('/:id', async (req, res) => {
  const job = await Job.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!job) return notFound(res);
  res.json(job);
});

router.delete('/:id', async (req, res) => {
  if (await Candidate.exists({ job: req.params.id })) {
    return res.status(409).json({ message: 'Job still has candidates' });
  }
  if (!(await Job.findByIdAndDelete(req.params.id))) return notFound(res);
  res.status(204).end();
});

module.exports = router;
