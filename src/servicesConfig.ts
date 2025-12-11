import type { DashboardData } from './storage/userStorage'

export type BaseService = {
  key: string
  name: string
  description: string
  conditions: string[]
  requirements?: string[]
  steps: string[]
  isAutomatable: boolean
}

// Legacy type alias for backward compatibility
export type ServiceDefinition = BaseService

export const AUTOMATABLE_SERVICES: BaseService[] = [
  {
    key: 'family_record_replacement',
    name: 'طلب بدل تالف لسجل الأسرة‏',
    description:
      'تتيح هذه الخدمة للمستفيد طلب إصدار بدل تالف لسجل الأسرة إلكترونيًا، مع إمكانية توصيل الوثيقة إلى العنوان الوطني المسجل.',
    conditions: ['أن يكون لدى المستفيد سجل أسرة', 'ألا توجد على المستفيد غرامات'],
    requirements: ['وجود عنوان وطني محدث على منصة أبشر', 'دفع أجور التوصيل'],
    steps: [
      'تسجيل الدخول إلى موقع منصة أبشر',
      'اختيار "خدمات الأحوال المدنية" ثم "خدمات سجل الأسرة" ثم "طلب بدل تالف لسجل الأسرة"',
      'استعراض الصفحة الترحيبية وشروط الخدمة',
      'اختيار "طلب جديد"',
      'عرض بيانات سجل الأسرة',
      'الإقرار بصحة البيانات واختيار "متابعة"',
      'عرض العناوين المسجلة في أبشر',
      'اختيار عنوان التوصيل ثم اختيار "التالي"',
      'استكمال الطلب ودفع أجور التوصيل',
      'حفظ الرقم المرجعي بعد إتمام الطلب',
    ],
    isAutomatable: true,
  },
  {
    key: 'print_driving_license',
    name: 'طباعة رخصة السير',
    description: 'تتيح هذه الخدمة للمستفيد طباعة رخصة السير إلكترونيًا وطلب توصيلها عبر البريد.',
    conditions: ['سداد جميع المخالفات المرورية المسجلة على المركبة.', 'وجود رخصة سير سارية.', 'توفر مركبة مسجلة باسم المستفيد في النظام.'],
    requirements: ['دفع أجور التوصيل'],
    steps: [
      'تسجيل الدخول إلى موقع منصة أبشر',
      'اختيار "المركبات"',
      'اختيار "إدارة المركبات"',
      'اختيار المركبة',
      'اختيار "طباعة رخصة السير"',
      'تقديم طلب الطباعة واختيار التوصيل عبر البريد',
    ],
    isAutomatable: true,
  },
  {
    key: 'birth_certificate_replacement',
    name: 'طلب بدل تالف لشهادة الميلاد‏',
    description:
      'تتيح هذه الخدمة للمستفيد طلب إصدار بدل تالف لشهادة الميلاد له أو لأحد أفراد أسرته إلكترونيًا، مع إمكانية توصيل الوثيقة إلى العنوان الوطني المسجل.',
    conditions: ['ألا يكون على المستفيد غرامات.'],
    requirements: ['وجود عنوان وطني محدث على منصة أبشر', 'دفع أجور التوصيل'],
    steps: [
      'تسجيل الدخول إلى موقع منصة أبشر',
      'اختيار "خدمات الأحوال المدنية" ثم "خدمات شهادة الميلاد" ثم "طلب بدل تالف لشهادة الميلاد"',
      'استعراض الصفحة الترحيبية وشروط الخدمة',
      'اختيار "طلب جديد"',
      'عرض بيانات شهادة الميلاد',
      'الإقرار بصحة البيانات واختيار "متابعة"',
      'عرض العناوين المسجلة في أبشر',
      'اختيار عنوان التوصيل ثم اختيار "التالي"',
      'استكمال الطلب ودفع أجور التوصيل',
      'حفظ الرقم المرجعي بعد إتمام الطلب',
    ],
    isAutomatable: true,
  },
]

// Legacy export for backward compatibility
export const servicesConfig = AUTOMATABLE_SERVICES

export function evaluateServiceConditions(service: BaseService, dashboard: DashboardData) {
  const details = getConditionStatuses(service, dashboard)
  const failing = details.find((c) => !c.passed)
  return {
    passed: !failing,
    failingCondition: failing?.conditionText,
    details,
  }
}

function getConditionStatuses(service: BaseService, dashboard: DashboardData) {
  switch (service.key) {
    case 'family_record_replacement':
      return [
        { conditionText: service.conditions[0], passed: dashboard.familyRecordExists === true },
        { conditionText: service.conditions[1], passed: dashboard.govFines === 0 },
      ]
    case 'print_driving_license':
      return [
        { conditionText: service.conditions[0], passed: dashboard.trafficViolations === 0 },
        { conditionText: service.conditions[1], passed: dashboard.hasDrivingLicense && dashboard.drivingLicenseStatus === 'سارية' },
        { conditionText: service.conditions[2], passed: dashboard.hasVehicle === true },
      ]
    case 'birth_certificate_replacement':
      return [{ conditionText: service.conditions[0], passed: dashboard.govFines === 0 }]
    default:
      return service.conditions.map((conditionText) => ({ conditionText, passed: false }))
  }
}

