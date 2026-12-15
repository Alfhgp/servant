import { singleton } from "tsyringe";
import type { TaskFn, ScheduledTask } from "node-cron";
import cron from "node-cron";

@singleton()
export class CronService {
    private tasks: Map<string, ScheduledTask> = new Map();

    constructor() {
        console.log("CronService initialized");
    }

    schedule(expression: string, name: string, task: TaskFn) {
        const scheduledTask = cron.schedule(expression, task, { name });
        console.log(`Cron task ${name} started! Repetition: ${expression}`);
        this.tasks.set(name, scheduledTask);
    }
}
