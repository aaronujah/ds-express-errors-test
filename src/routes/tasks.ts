import { Router } from 'express';
import { createTask, getTask, listTasks } from '../controllers/taskController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createTaskSchema } from '../schemas/task.js';

export const tasksRouter = Router();

tasksRouter.use(requireAuth);
tasksRouter.post('/', validate(createTaskSchema), createTask);
tasksRouter.get('/', listTasks);
tasksRouter.get('/:id', getTask);
