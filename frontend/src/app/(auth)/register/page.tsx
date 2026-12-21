import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RegisterForm } from '@/features/authentication/auth-forms';

export const metadata = { title: 'Register' };

export default function RegisterPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16 md:py-24">
      <Card>
        <CardHeader>
          <CardTitle>Create your ServiceLane account</CardTitle>
          <CardDescription>
            Choose a vehicle owner garage account or register your independent workshop.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RegisterForm />
        </CardContent>
      </Card>
    </div>
  );
}
