import type { ThreadLabels } from '@proedis/ui/data/thread';
import fileLabels from '../../forms/file-upload/labels';


const DAY = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

const TIME = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });

const FULL = new Intl.DateTimeFormat('en-GB', { dateStyle: 'full', timeStyle: 'short' });

const RELATIVE = new Intl.RelativeTimeFormat('en-GB', { numeric: 'auto' });

/** "Today", "Yesterday", or the day in words: the application decides how a day reads */
function day(iso: string): string {
  const date = new Date(iso);
  const today = new Date();
  const days = Math.round((new Date(today.toDateString()).getTime() - new Date(date.toDateString()).getTime()) / 86_400_000);

  if (days < 2) {
    const text = RELATIVE.format(-days, 'day');

    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  return DAY.format(date);
}

/** Every text of a thread, the formats of its dates included */
const labels: ThreadLabels = {
  day,
  time       : (iso) => TIME.format(new Date(iso)),
  dateTime   : (iso) => FULL.format(new Date(iso)),
  edited     : '(edited)',
  reply      : 'Reply',
  edit       : 'Edit',
  delete     : 'Delete',
  save       : 'Save',
  saving     : 'Saving',
  cancel     : 'Cancel',
  editError  : 'The change was not saved. Try again.',
  message    : 'Message',
  placeholder: 'Write a message, @ to mention someone',
  send       : 'Send',
  sending    : 'Sending',
  sendError  : 'The message was not sent. Try again.',
  replyingTo : (name) => `Replying to ${name}`,
  cancelReply: 'Do not reply',
  mentions   : 'People',
  attach     : 'Attach files',
  remove     : fileLabels.remove,
  added      : fileLabels.added,
  rejection  : fileLabels.rejection,
  formatSize : fileLabels.formatSize,
  attachments: {
    download : (name) => `Download ${name}`,
    retry    : 'Retry',
    uploading: 'Uploading…',
    failed   : 'Not uploaded'
  }
};

export default labels;
