export interface EmailRecord {
  id: string;
  userId: string;
  to: string;
  subject: string;
  body: string;
  sentAt: string;
  mocked: boolean;
}
