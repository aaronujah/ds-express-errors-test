import type { Response } from 'express';
import { Errors, asyncHandler } from 'ds-express-errors';
import { Task } from '../models/Task.js';
import type { CreateTaskInput } from '../schemas/task.js';
import type { AuthenticatedRequest } from '../middleware/auth.js';

function publicTask(task: {
  _id: { toString(): string };
  title: string;
  description?: string | null;
  completed?: boolean | null;
  owner: { toString(): string };
}) {
  return {
    id: task._id.toString(),
    title: task.title,
    description: task.description ?? '',
    completed: Boolean(task.completed),
    owner: task.owner.toString(),
  };
}

export const createTask = asyncHandler(async (req: AuthenticatedRequest, res: Response, next) => {
  if (!req.user) {
    return next(Errors.Unauthorized());
  }

  const body = req.body as CreateTaskInput;
  const task = await Task.create({
    title: body.title,
    description: body.description ?? '',
    completed: body.completed ?? false,
    owner: req.user.sub,
  });

  res.status(201).json({ task: publicTask(task) });
});

export const listTasks = asyncHandler(async (req: AuthenticatedRequest, res: Response, next) => {
  if (!req.user) {
    return next(Errors.Unauthorized());
  }

  const tasks = await Task.find({ owner: req.user.sub }).sort({ createdAt: -1 });
  res.json({ tasks: tasks.map(publicTask) });
});

export const getTask = asyncHandler(async (req: AuthenticatedRequest, res: Response, next) => {
  if (!req.user) {
    return next(Errors.Unauthorized());
  }

  const id = req.params.id;
  // Invalid ObjectId values throw CastError from Mongoose — mapped by the library.
  const task = await Task.findOne({ _id: id, owner: req.user.sub });
  if (!task) {
    return next(Errors.NotFound('Task not found'));
  }

  res.json({ task: publicTask(task) });
});
