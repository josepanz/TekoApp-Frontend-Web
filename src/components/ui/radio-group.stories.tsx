import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { Label } from './label';
import { RadioGroup, RadioGroupItem } from './radio-group';

const meta = {
  title: 'UI/RadioGroup',
  component: RadioGroup,
  tags: ['autodocs'],
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <RadioGroup {...args} defaultValue="original" aria-label="Repuesto">
      {['Económico', 'Original', 'Premium'].map((label) => (
        <Label key={label} className="flex items-center gap-2">
          <RadioGroupItem value={label.toLowerCase()} />
          {label}
        </Label>
      ))}
    </RadioGroup>
  ),
};
