import 'dotenv/config';
import { glob } from 'glob';
import { readFile } from 'fs/promises';
import inquirer from 'inquirer';
import * as wp from 'web-push';

const subscriptions = await glob('subscriptions/**/*.json');

if (subscriptions.length > 0) {
  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'title',
      message: 'Notification title',
    },
    {
      type: 'input',
      name: 'body',
      message: 'Notification body',
    },
    {
      type: 'input',
      name: 'url',
      message: 'Notification path',
      default: '/',
    },
  ]);

  const payload = JSON.stringify(answers);

  wp.setVapidDetails(
    'https://minkiele.github.io',
    process.env.VAPID_PUBKEY,
    process.env.VAPID_PVTKEY
  );

  for (const subscription of subscriptions) {
    const psp = await readFile(subscription);
    const psj = JSON.parse(psp);
    const ps = {
      endpoint: psj.endpoint,
      expirationTime: null,
      keys: {
        auth: psj.auth,
        p256dh: psj.p256dh,
      },
    };
    await wp.sendNotification(ps, payload);
  }
  console.log('All notifications sent');
}
