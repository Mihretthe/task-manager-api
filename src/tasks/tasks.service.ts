import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task, TaskStatus } from './task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private tasksRepo: Repository<Task>,
  ) {}

  async create(createDto: CreateTaskDto, ownerId: string): Promise<Task> {
    const task = this.tasksRepo.create({ ...createDto, ownerId });
    return this.tasksRepo.save(task);
  }

  async findByOwner(ownerId: string): Promise<Task[]> {
    return this.tasksRepo.find({ where: { ownerId } });
  }

  async findAll(): Promise<Task[]> {
    return this.tasksRepo.find();
  }

  async findOne(id: string): Promise<Task> {
    const task = await this.tasksRepo.findOne({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  async update(id: string, updateDto: UpdateTaskDto, requesterId: string, requesterRole: string): Promise<Task> {
    const task = await this.findOne(id);
    if (task.ownerId !== requesterId && requesterRole !== 'admin') {
      throw new ForbiddenException('Not allowed to update this task');
    }
    Object.assign(task, updateDto);
    return this.tasksRepo.save(task);
  }

  async remove(id: string, requesterId: string, requesterRole: string) {
    const task = await this.findOne(id);
    if (task.ownerId !== requesterId && requesterRole !== 'admin') {
      throw new ForbiddenException('Not allowed to delete this task');
    }
    await this.tasksRepo.delete(id);
    return { deleted: true };
  }
}
