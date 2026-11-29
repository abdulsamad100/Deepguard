import { Shield } from 'lucide-react';
import Anchor from './Anchor.jsx';

export default function Brand() {
  return (
    <Anchor to="top" className="brand">
      <span><Shield size={19} /></span> DeepGuard AI
    </Anchor>
  );
}
