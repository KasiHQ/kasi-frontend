import React from 'react';
import { AppStatCard } from '../../../components/ui/AppUI';

const StatsCard = ({ label, value, sub, isPrimary = false }) => (
  <AppStatCard label={label} value={value} sub={sub} highlight={isPrimary} />
);

export default StatsCard;
