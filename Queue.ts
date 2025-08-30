import { Message } from './Database';

export class Queue {
  private messages: Message[];
  private lockSet: Set<string>;
  private processing: Map<string, string>;

  constructor() {
    this.messages = [];
    this.processing = new Map();
    this.lockSet = new Set();
  }

  Enqueue = (message: Message) => {
    this.messages.push(message);
  };

  Dequeue = (workerId: number): Message | undefined => {
    let offset = this.getOffset();
    if (offset === -1) return;
    let msg = this.messages.splice(offset, 1)[0];

    this.lockSet.add(msg.key);
    this.processing.set(msg.id, msg.key);

    return msg;
  };

  private getOffset = () => {
    for (let offset = 0; offset < this.messages.length; offset++)
      if (!this.lockSet.has(this.messages[offset].key)) return offset;

    return -1;
  };

  Confirm = (workerId: number, messageId: string) => {
    this.lockSet.delete(this.processing.get(messageId) || '');
    this.processing.delete(messageId);
  };

  Size = () => {
    return this.messages.length;
  };
}
