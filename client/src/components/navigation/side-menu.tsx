import { User, ClipboardList, Award, Download, Settings, Share, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface SideMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onShowHikes: () => void;
  onExportCSV: () => void;
}

export function SideMenu({ isOpen, onClose, onShowHikes, onExportCSV }: SideMenuProps) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={onClose}
        />
      )}
      
      <div className={`fixed inset-y-0 right-0 z-50 w-80 max-w-full bg-white shadow-xl transform transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}>
        <div className="flex flex-col h-full">
          
          {/* Menu Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Menu</h3>
            <Button variant="ghost" size="sm" onClick={onClose} data-testid="button-close-menu">
              ✕
            </Button>
          </div>

          {/* User Profile Section */}
          <div className="p-4 border-b border-gray-200">
            <div className="w-16 h-16 bg-forest-100 rounded-full flex items-center justify-center mb-3">
              <User className="w-8 h-8 text-forest-600" />
            </div>
            <h4 className="font-semibold text-gray-900">Trail Explorer</h4>
            <p className="text-sm text-gray-500">Member since 2024</p>
          </div>

          {/* Menu Items */}
          <nav className="flex-1 overflow-y-auto">
            <div className="p-4 space-y-2">
              
              <Button
                variant="ghost"
                className="w-full justify-start space-x-3"
                onClick={() => { onShowHikes(); onClose(); }}
                data-testid="button-show-hikes"
              >
                <ClipboardList className="w-5 h-5" />
                <span>My Hikes</span>
              </Button>

              <Button
                variant="ghost"
                className="w-full justify-start space-x-3"
                data-testid="button-show-badges"
              >
                <Award className="w-5 h-5" />
                <span>Badges & Goals</span>
              </Button>

              <Button
                variant="ghost"
                className="w-full justify-start space-x-3"
                onClick={onExportCSV}
                data-testid="button-export-data"
              >
                <Download className="w-5 h-5" />
                <span>Export Data</span>
              </Button>

              <Button
                variant="ghost"
                className="w-full justify-start space-x-3"
                data-testid="button-settings"
              >
                <Settings className="w-5 h-5" />
                <span>Settings</span>
              </Button>

            </div>

            {/* Export Quick Actions */}
            <div className="p-4 border-t border-gray-200">
              <h5 className="text-sm font-medium text-gray-900 mb-3">Quick Export</h5>
              <div className="space-y-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start space-x-3"
                  onClick={onExportCSV}
                  data-testid="button-export-csv"
                >
                  <FileText className="w-4 h-4" />
                  <span>Export CSV</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start space-x-3"
                  data-testid="button-share-progress"
                >
                  <Share className="w-4 h-4" />
                  <span>Share Progress</span>
                </Button>
              </div>
            </div>
          </nav>

        </div>
      </div>
    </>
  );
}
