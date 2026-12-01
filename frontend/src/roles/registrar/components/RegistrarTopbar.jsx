import {registrarStaff} from '../pages/data.js';
import {InfoIcon, StudentPortalIcon} from '../pages/icons.jsx';

function RegistrarTopbar({
  user,
  activeNav,
  onNavigate,
  onOpenTechStackModal,
  onSwitchToStudentView
}) {
  return (
    <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-[#E7DFD0] bg-white/95 px-6 backdrop-blur-md">
      {/* Welcome Title */}
      {activeNav === 'dashboard' && (
      <div className="flex flex-col">
        <h1 className="font-display text-[19px] font-extrabold tracking-tight text-[#073B23] leading-tight sm:text-[21px]">
          Welcome, {user?.name ?? registrarStaff.name}!
        </h1>
        <p className="text-[12px] font-medium text-[#77786F]">
          {registrarStaff.office} &bull; Student Service Request Management
        </p>
      </div>
      )}

      {/* Right Actions & Profile */}
      <div className="ml-auto flex items-center gap-3 sm:gap-4">
        {/* Staff Profile Avatar Card */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-[#E7DFD0]">
          <div className="grid size-9 place-items-center rounded-full bg-[#073B23] text-[12px] font-extrabold text-[#8A7344] ring-2 ring-[#E7DFD0]">
            {registrarStaff.avatar}
          </div>
          <div className="hidden flex-col text-left sm:flex">
            <span className="text-[13px] font-bold leading-none text-[#073B23]">
              {registrarStaff.name}
            </span>
            <span className="mt-1 text-[11px] font-medium leading-none text-[#77786F]">
              {registrarStaff.title}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default RegistrarTopbar;
