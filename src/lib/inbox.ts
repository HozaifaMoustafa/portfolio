import "server-only";
import type { ObjectId } from "mongodb";

/* Messages from the contact form ("messages") and newsletter subscribers ("subscribers"). Admin only. */

export type MessageDoc = {
  _id: ObjectId;
  name: string;
  email: string;
  message: string;
  createdAt: Date;
  read: boolean;
  /** Whether the email alert went out. */
  alerted: boolean;
};

export type SubscriberDoc = {
  _id: ObjectId;
  email: string;
  status: "pending" | "confirmed";
  /** Random, used in the confirm and unsubscribe links. */
  token: string;
  createdAt: Date;
  confirmedAt?: Date;
  /** When the confirmation email was last sent (none until a verified sender exists). */
  invitedAt?: Date;
};
