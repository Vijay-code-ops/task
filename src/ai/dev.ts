import { config } from 'dotenv';
config();

import '@/ai/flows/dependency-mapping.ts';
import '@/ai/flows/task-breakdown.ts';
import '@/ai/flows/natural-language-updates.ts';
import '@/ai/flows/task-complexity.ts';
import '@/ai/flows/role-suggestion.ts';
import '@/ai/flows/send-message.ts';
import '@/ai/flows/send-invitation.ts';
import '@/ai/flows/generate-code.ts';
