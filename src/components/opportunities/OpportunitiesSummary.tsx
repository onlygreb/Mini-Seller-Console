import React from 'react';
import type { Opportunity } from '../../types';

interface OpportunitiesSummaryProps {
  opportunities: Opportunity[];
}

export const OpportunitiesSummary: React.FC<OpportunitiesSummaryProps> = ({ opportunities }) => {
  const totalOpportunities = opportunities.length;
  const activeOpportunities = opportunities.filter(opp => !opp.stage.includes('closed')).length;
  const closedWon = opportunities.filter(opp => opp.stage === 'closed-won').length;
  const closedLost = opportunities.filter(opp => opp.stage === 'closed-lost').length;
  
  const totalValue = opportunities
    .filter(opp => opp.amount && !opp.stage.includes('closed'))
    .reduce((sum, opp) => sum + (opp.amount || 0), 0);
  
  const wonValue = opportunities
    .filter(opp => opp.stage === 'closed-won' && opp.amount)
    .reduce((sum, opp) => sum + (opp.amount || 0), 0);
  
  const winRate = totalOpportunities > 0 ? Math.round((closedWon / (closedWon + closedLost)) * 100) : 0;

  const stageCounts = {
    prospecting: opportunities.filter(opp => opp.stage === 'prospecting').length,
    qualification: opportunities.filter(opp => opp.stage === 'qualification').length,
    proposal: opportunities.filter(opp => opp.stage === 'proposal').length,
    negotiation: opportunities.filter(opp => opp.stage === 'negotiation').length,
    closed: opportunities.filter(opp => opp.stage.includes('closed')).length,
  };

  const summaryCards = [
    {
      title: 'Total Opportunities',
      value: totalOpportunities.toString(),
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-100 dark:bg-blue-900'
    },
    {
      title: 'Active Pipeline',
      value: activeOpportunities.toString(),
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      color: 'text-yellow-600 dark:text-yellow-400',
      bgColor: 'bg-yellow-100 dark:bg-yellow-900'
    },
    {
      title: 'Pipeline Value',
      value: `$${totalValue.toLocaleString()}`,
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
        </svg>
      ),
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-100 dark:bg-green-900'
    },
    {
      title: 'Won Value',
      value: `$${wonValue.toLocaleString()}`,
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'text-emerald-600 dark:text-emerald-400',
      bgColor: 'bg-emerald-100 dark:bg-emerald-900'
    },
    {
      title: 'Win Rate',
      value: `${winRate}%`,
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      ),
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-100 dark:bg-purple-900'
    },
    {
      title: 'Closed Lost',
      value: closedLost.toString(),
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      ),
      color: 'text-red-600 dark:text-red-400',
      bgColor: 'bg-red-100 dark:bg-red-900'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {summaryCards.map((card, index) => (
          <div key={index} className="card p-6">
            <div className="flex items-center">
              <div className={`flex-shrink-0 p-3 rounded-lg ${card.bgColor}`}>
                <div className={card.color}>
                  {card.icon}
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{card.title}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{card.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Stage Breakdown */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Pipeline by Stage</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {Object.entries(stageCounts).map(([stage, count]) => (
            <div key={stage} className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{count}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                {stage === 'closed' ? 'Closed' : stage.replace('-', ' ')}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
