import { http, HttpResponse, delay } from 'msw';
import {
  attemptsByLearner, buildSummary, content, db, learners, newContentId, serverNotifications,
} from './data';
import { getAttemptLog } from './attemptLog';

/** Mock REST API. Every response has realistic latency; errors can be simulated. */
const withLatency = (resolver) => async (info) => {
  await delay(350 + Math.random() * 450);
  if (info.request.headers.get('x-simulate-error') === '1') {
    return HttpResponse.json({ message: 'Simulated server error (503 Service Unavailable)' }, { status: 503 });
  }
  return resolver(info);
};

export const handlers = [
  http.post('/api/auth/login', withLatency(async ({ request }) => {
    const { email, password } = await request.json();
    if (password !== 'demo123') {
      return HttpResponse.json({ message: 'Invalid email or password' }, { status: 401 });
    }
    return HttpResponse.json({ token: 'demo-token', user: { ...db.profile, email } });
  })),
  http.get('/api/auth/me', withLatency(() => HttpResponse.json(db.profile))),
  http.patch('/api/auth/me', withLatency(async ({ request }) => {
    const changes = await request.json();
    db.profile = { ...db.profile, fullName: changes.fullName, affiliation: changes.affiliation, researchFocus: changes.researchFocus };
    return HttpResponse.json(db.profile);
  })),

  http.get('/api/analytics/summary', withLatency(() => HttpResponse.json(buildSummary()))),

  http.get('/api/learners', withLatency(() => HttpResponse.json(learners))),
  http.get('/api/learners/:id/attempts', withLatency(({ params }) => {
    const list = attemptsByLearner[params.id];
    if (!list) return HttpResponse.json({ message: 'Learner not found' }, { status: 404 });
    return HttpResponse.json(list);
  })),

  http.get('/api/attempts', withLatency(() => HttpResponse.json(getAttemptLog()))),

  http.get('/api/content', withLatency(() => HttpResponse.json(content))),
  http.post('/api/content', withLatency(async ({ request }) => {
    const unit = { ...(await request.json()), id: newContentId() };
    content.push(unit);
    return HttpResponse.json(unit, { status: 201 });
  })),
  http.patch('/api/content/:id', withLatency(async ({ params, request }) => {
    const unit = content.find((c) => c.id === params.id);
    if (!unit) return HttpResponse.json({ message: 'Content block not found' }, { status: 404 });
    Object.assign(unit, await request.json());
    return HttpResponse.json(unit);
  })),
  http.delete('/api/content/:id', withLatency(({ params }) => {
    const i = content.findIndex((c) => c.id === params.id);
    if (i >= 0) content.splice(i, 1);
    return new HttpResponse(null, { status: 204 });
  })),

  http.get('/api/adaptation/rules', withLatency(() => HttpResponse.json(db.rules))),
  http.put('/api/adaptation/rules', withLatency(async ({ request }) => {
    db.rules = await request.json();
    return HttpResponse.json(db.rules);
  })),

  http.get('/api/notifications', withLatency(() => HttpResponse.json(serverNotifications))),
];
