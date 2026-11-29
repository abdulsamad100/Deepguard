import { Shield } from 'lucide-react';
import Anchor from './Anchor.jsx';

export default function Brand({ onClick }) {
  return (
    <Anchor route="/" className="brand" onClick={onClick}>
      <span><Shield size={19} /></span> DeepGuard AI
    </Anchor>
  );
}
