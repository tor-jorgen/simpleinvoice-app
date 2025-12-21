import React from 'react';
import { REQUIRED_COLOR } from './Constants.ts';

interface RequiredLabelProps {
  label: string;
}

const RequiredLabel = ({ label }: RequiredLabelProps) => {
  // Cannot use useTranslation here, as the following error might appear:
  // Uncaught Error: Rendered more hooks than during the previous render.???
  return (
    <span>
      {label} {<span style={{ color: REQUIRED_COLOR }}> *</span>}
    </span>
  );
};

export default RequiredLabel;
