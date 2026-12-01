import { notFound } from 'next/navigation';
import VerificationHarness from './verificationHarness';
export default function InternalBeamSawVerification(){
  if(process.env.DRAFTELM_INTERNAL_VERIFICATION!=='1')notFound();
  return <VerificationHarness/>;
}
