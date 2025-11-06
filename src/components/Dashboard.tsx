import type { Project, Locale } from '../types';
import { metricsFromCTs } from '../utils/models';
import { t } from '../i18n';

interface DashboardProps {
  project: Project;
  lang: Locale;
}

export default function Dashboard({ project, lang }: DashboardProps) {
  const metrics = metricsFromCTs(project?.casosTeste || []);
  
  const executionRate = metrics.total > 0 
    ? Math.round((metrics.executed / metrics.total) * 100) 
    : 0;
  
  const passRate = metrics.executed > 0
    ? Math.round((metrics.passed / metrics.executed) * 100)
    : 0;

  const suitesStats = (project?.casosTeste || []).reduce((acc, ct) => {
    const suite = ct.suite || 'Sem Suite';
    if (!acc[suite]) {
      acc[suite] = { total: 0, passed: 0, failed: 0, blocked: 0, executed: 0 };
    }
    acc[suite].total++;
    if (ct.executed) acc[suite].executed++;
    if (ct.statusExecucao === 'Passed') acc[suite].passed++;
    if (ct.statusExecucao === 'Failed') acc[suite].failed++;
    if (ct.statusExecucao === 'Blocked') acc[suite].blocked++;
    return acc;
  }, {} as Record<string, { total: number; passed: number; failed: number; blocked: number; executed: number }>);

  return (
    <div className="space-y-6 mb-8 animate-fade-in">
      {/* Main Metrics */}
      <div className="card p-6">
        <h3 className="text-xl font-bold mb-4">📊 Resumo Geral</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-gray-900 dark:text-white">{metrics.total}</div>
            <div className="text-sm text-muted mt-1">{t('metrics.total', lang)}</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary dark:text-primary-dark">{metrics.executed}</div>
            <div className="text-sm text-muted mt-1">{t('metrics.executed', lang)}</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-success dark:text-success-dark">{metrics.passed}</div>
            <div className="text-sm text-muted mt-1">{t('metrics.passed', lang)}</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-danger dark:text-danger-dark">{metrics.failed}</div>
            <div className="text-sm text-muted mt-1">{t('metrics.failed', lang)}</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-warning dark:text-warning-dark">{metrics.blocked}</div>
            <div className="text-sm text-muted mt-1">{t('metrics.blocked', lang)}</div>
          </div>
        </div>
      </div>

      {/* Progress Bars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Taxa de Execução</h3>
          <div className="mb-2 flex justify-between items-center">
            <span className="text-2xl font-bold text-gray-900 dark:text-white">{executionRate}%</span>
            <span className="text-sm text-muted">{metrics.executed}/{metrics.total}</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
            <div
              className="bg-primary dark:bg-primary-dark h-4 rounded-full transition-all duration-500"
              style={{ width: `${executionRate}%` }}
            />
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Taxa de Aprovação</h3>
          <div className="mb-2 flex justify-between items-center">
            <span className="text-2xl font-bold text-success dark:text-success-dark">{passRate}%</span>
            <span className="text-sm text-muted">{metrics.passed}/{metrics.executed}</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
            <div
              className="bg-success dark:bg-success-dark h-4 rounded-full transition-all duration-500"
              style={{ width: `${passRate}%` }}
            />
          </div>
        </div>
      </div>

      {/* Suites Statistics */}
      {Object.keys(suitesStats).length > 0 && (
        <div className="card overflow-hidden">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-900 dark:text-white">Estatísticas por Suite</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800/50">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Suite</th>
                  <th className="px-6 py-3 text-center text-sm font-semibold">Total</th>
                  <th className="px-6 py-3 text-center text-sm font-semibold">Executados</th>
                  <th className="px-6 py-3 text-center text-sm font-semibold">Passaram</th>
                  <th className="px-6 py-3 text-center text-sm font-semibold">Falharam</th>
                  <th className="px-6 py-3 text-center text-sm font-semibold">Impedidos</th>
                  <th className="px-6 py-3 text-center text-sm font-semibold">Taxa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {Object.entries(suitesStats).map(([suite, stats]) => {
                  const rate = stats.executed > 0 
                    ? Math.round((stats.passed / stats.executed) * 100) 
                    : 0;
                  return (
                    <tr key={suite} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                      <td className="px-6 py-4 font-medium">{suite}</td>
                      <td className="px-6 py-4 text-center">{stats.total}</td>
                      <td className="px-6 py-4 text-center">{stats.executed}</td>
                      <td className="px-6 py-4 text-center text-success dark:text-success-dark font-semibold">
                        {stats.passed}
                      </td>
                      <td className="px-6 py-4 text-center text-danger dark:text-danger-dark font-semibold">
                        {stats.failed}
                      </td>
                      <td className="px-6 py-4 text-center text-warning dark:text-warning-dark font-semibold">
                        {stats.blocked}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                            rate >= 80
                              ? 'bg-success/10 text-success dark:bg-success-dark/20 dark:text-success-dark'
                              : rate >= 50
                              ? 'bg-warning/10 text-warning dark:bg-warning-dark/20 dark:text-warning-dark'
                              : 'bg-danger/10 text-danger dark:bg-danger-dark/20 dark:text-danger-dark'
                          }`}
                        >
                          {rate}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
