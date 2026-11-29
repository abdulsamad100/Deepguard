// All page copy lives here. Check every product claim against what your backend really does.
import { FileText, Image, AudioLines, Video, Link, Scale, Landmark, GraduationCap, Newspaper } from 'lucide-react';

export const MODES = [
  { id: 'text', label: 'Text', icon: FileText, title: 'Written work', accept: '.txt,.md',
    body: 'Essays, filings, articles and messages, checked for language-model writing patterns.',
    checks: ['Sentence-level highlighting', 'Predictability and rhythm', 'Mixed human and AI passages'] },
  { id: 'image', label: 'Image', icon: Image, title: 'Photos and scans', accept: '.jpg,.jpeg,.png,.webp',
    body: 'Generated or edited pictures, from fabricated scenes to altered documents.',
    checks: ['Generator artefacts', 'Edited regions', 'File metadata'] },
  { id: 'audio', label: 'Audio', icon: AudioLines, title: 'Voice recordings', accept: '.wav,.mp3,.ogg,.m4a,.flac,.webm',
    body: 'Cloned and synthesised speech in calls, voice notes and recorded statements.',
    checks: ['Synthetic voice markers', 'Spectral irregularities', 'Splices and joins'] },
  { id: 'video', label: 'Video', icon: Video, title: 'Video footage', accept: 'video/*',
    body: 'Face swaps, lip-sync edits and fully generated clips, examined frame by frame.',
    checks: ['Frame consistency', 'Lip and voice match', 'Timestamps of suspect segments'] },
  { id: 'url', label: 'URL', icon: Link, title: 'Web pages', accept: '',
    body: 'Give a link and the content on the page is collected and checked.',
    checks: ['Page text', 'Embedded media', 'Capture time on record'] },
];

export const STEPS = [
  ['Submit', 'Paste text, upload a file or give a link.'],
  ['Fingerprint', 'A SHA-256 hash ties the report to the exact file that was examined.'],
  ['Analyze', 'Detectors for that content type look for synthetic signatures.'],
  ['Report', 'You get a verdict, a confidence level, the evidence and the limits of the test.'],
];

export const SECTORS = [
  { id: 'courts', icon: Scale, name: 'Courts and legal teams',
    lead: 'Screen digital exhibits before anyone relies on them.',
    uses: ['Recordings, images and documents offered as evidence', 'A file hash to show which copy was examined', 'Findings written so counsel and experts can test them'],
    note: 'The report supports a qualified forensic examiner. It does not replace one, and admissibility is decided by the court.' },
  { id: 'gov', icon: Landmark, name: 'Government departments',
    lead: 'Check material before it informs a decision or a public statement.',
    uses: ['Suspected fake statements by officials', 'Submitted documents and photographs', 'Viral media during emergencies'],
    note: 'Confirm your department’s data-handling rules before uploading restricted material.' },
  { id: 'edu', icon: GraduationCap, name: 'Teachers and universities',
    lead: 'Understand how a piece of student work was likely produced.',
    uses: ['Essays, assignments and theses', 'Passages that read differently from the rest', 'A report to discuss with the student'],
    note: 'A score alone is not proof of misconduct. Talk to the student and review drafts first.' },
  { id: 'news', icon: Newspaper, name: 'Newsrooms and fact-checkers',
    lead: 'Verify what is circulating before you publish it.',
    uses: ['User-submitted photos and video', 'Leaked audio clips', 'Suspicious web articles'],
    note: 'Pair detection with source checks and reverse searches.' },
];

export const FAQS = [
  ['Can DeepGuard prove that something was made with AI?', 'No detector can. DeepGuard reports how strongly the content matches known synthetic signatures and shows why. Treat the result as one piece of evidence.'],
  ['Can it be wrong?', 'Yes. It can flag human work as AI, and miss AI content. Compression, re-recording, translation, heavy editing and new generators all make detection harder.'],
  ['What goes into a report?', 'A verdict and confidence level, the file hash and time of analysis, the findings with their location in the file, and the limitations that apply.'],
  ['Can a report be used in court?', 'It can help a legal team or examiner decide what needs closer study. Whether it is admissible depends on your jurisdiction, the method used and expert testimony.'],
  ['Which content can I check?', 'Text (up to 10,000 characters per scan), images, audio, video and web addresses.'],
];
