import type { OtpInputLabels } from '@proedis/ui/forms/otp-input';


/** The one text an OtpInput says of its own, the name of a box after the first: the application passes it once */
const labels: OtpInputLabels = {
  character: (position, length) => `Character ${position} of ${length}`
};

export default labels;
