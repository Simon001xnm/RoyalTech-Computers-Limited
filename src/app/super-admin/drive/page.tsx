import type { Metadata } from 'next';
import { DriveClient } from './components/drive-client';

export const metadata: Metadata = {
  title: 'Master Drive | Platform Control',
  description: 'Global file storage and asset management.',
};

export default function MasterDrivePage() {
  return <DriveClient />;
}
