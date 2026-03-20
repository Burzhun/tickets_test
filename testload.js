import http from 'k6/http';

export let options = {
  vus: 1500, // виртуальные пользователи
  duration: '2s',
};

export default function () {
  http.post(
    'http://0.0.0.0:3000/reserve',
    JSON.stringify({
      user_id: 2,
      seat_id: 6,
    }),
    {
      headers: { 'Content-Type': 'application/json' },
    },
  );
}
