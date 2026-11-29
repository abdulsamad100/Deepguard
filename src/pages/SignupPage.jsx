import AuthLayout from '../components/auth/AuthLayout.jsx';
import SignupForm from '../components/auth/SignupForm.jsx';

export default function SignupPage() {
  return (
    <AuthLayout
      eyebrow="Get Started"
      title="Create a DeepGuard account."
      subtitle="Join investigators, educators, and reviewers verifying synthetic media with transparent evidence."
    >
      <SignupForm />
    </AuthLayout>
  );
}
