import { redirect } from 'next/navigation';
import Image from 'next/image';
import { currentUser } from '@/lib/auth';
import { I } from '@/lib/images';
import { LoginForm } from './LoginForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Staff sign in' };

export default async function Login() {
  if (await currentUser()) redirect('/admin');
  return (
    <main className="admin login">
      <div className="login__side">
        <span className="mark">SAVORA</span><p>Competition admin</p>
        <div className="arch"><Image src={I.formSide.src} width={I.formSide.width} height={I.formSide.height} alt="" sizes="(min-width: 900px) 22rem, 1px" /></div>
      </div>
      <div className="login__main"><h1>Staff sign in</h1><p>For Savora competition staff only. Every action is recorded.</p><LoginForm /></div>
    </main>
  );
}
