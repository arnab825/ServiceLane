import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoginForm } from '@/features/authentication/auth-forms';

export const metadata = { title: 'Log In' };

export default function LoginPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16 md:py-24">
      <Card>
        <CardHeader>
          <CardTitle>Sign in to ServiceLane</CardTitle>
          <CardDescription>
            Unified login for vehicle owners and independent workshop teams.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm />
        </CardContent>
      </Card>
    </div>
  );
}
