'use client';
import { useActionState, useState } from 'react';
import { signIn } from '../actions';

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, undefined);
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState('');
  return (
    <form className="form" action={action}>
      <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      <div className="field"><label htmlFor="password">Password</label><div className="pw"><input id="password" name="password" type={show ? 'text' : 'password'} autoComplete="current-password" required /><button type="button" onClick={() => setShow(!show)} aria-pressed={show}>{show ? 'Hide' : 'Show'}</button></div></div>
      <p className={state?.error ? 'field__msg is-error' : 'field__msg'} role="alert">{state?.error ?? ''}</p>
      <button className="btn btn--big" disabled={pending}>{pending && <span className="spin" aria-hidden="true" />}{pending ? 'Signing in' : 'Sign in'}</button>
    </form>
  );
}
