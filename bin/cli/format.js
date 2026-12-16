import { styleText } from 'node:util';

const relativeTime = new Intl.RelativeTimeFormat('en', { numeric: 'auto', style: 'short' });

const UNITS = [
  ['year', 60 * 60 * 24 * 365],
  ['month', 60 * 60 * 24 * 30],
  ['week', 60 * 60 * 24 * 7],
  ['day', 60 * 60 * 24],
  ['hour', 60 * 60],
  ['minute', 60],
];

function timeAgo(date) {
  const seconds = Math.round((new Date(date).getTime() - Date.now()) / 1000);
  const unit = UNITS.find(([, size]) => Math.abs(seconds) >= size);
  if (!unit) return 'just now';

  return relativeTime.format(Math.round(seconds / unit[1]), unit[0]);
}

/**
 * Render a hoot for the terminal:
 *
 *    @owlbert · 5 min. ago · 2 likes · 5c3e39af342143680d31775c
 *      replying to @gkoberger: Hello world!
 *      Hoot hoot
 */
export function formatHoot(hoot) {
  const meta = [timeAgo(hoot.createdAt)];
  if (hoot.likes?.length) {
    meta.push(`${hoot.likes.length} like${hoot.likes.length === 1 ? '' : 's'}`);
  }

  const lines = [
    `${styleText('bold', `@${hoot.username}`)} ${styleText('dim', `· ${meta.join(' · ')} · ${hoot._id}`)}`,
  ];

  // `replyto` is populated on the hoots we get back from the API, but it may be `null` if the
  // original hoot has since been deleted.
  if (hoot.replyto !== undefined) {
    const original = hoot.replyto ? `@${hoot.replyto.username}: ${hoot.replyto.post}` : 'a deleted hoot';
    lines.push(styleText('dim', `  replying to ${original}`));
  }

  lines.push(...hoot.post.split('\n').map(line => `  ${line}`));
  return lines.join('\n');
}
