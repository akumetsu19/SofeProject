import { ShoppingCart, Sparkles, Moon, Sun, LogOut, User, UserCircle } from 'lucide-react';
import { Button } from './ui/button';
import { useTheme } from './ThemeProvider';
import { useAuth } from './AuthProvider';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { motion, AnimatePresence } from 'motion/react';

interface NavigationProps {
  cartItemCount: number;
  onCartClick: () => void;
  onProfileClick?: () => void;
}

export function Navigation({ cartItemCount, onCartClick, onProfileClick }: NavigationProps) {
  const { theme, toggleTheme } = useTheme();
  const { user, logout, isCustomer } = useAuth();

  return (
    <nav className="border-b glass-effect sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 group cursor-pointer">
            {/* Sparkles icon */}
            <Sparkles className="size-8 text-primary animate-float" />

            {/* PrintCraft Studio logo with theme-adjusted gradient */}
            <h1
              className="
                font-bold text-lg md:text-xl
                bg-clip-text text-transparent
                bg-gradient-to-r
                from-[#3d2817] to-[#8b6f47]        /* darker gradient for light mode */
                dark:from-[#fef8f3] dark:to-[#f8ede3] /* lighter gradient for dark mode */
              "
            >
              PrintCraft Studio
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={toggleTheme}
              className="size-9 p-0"
            >
              {theme === 'light' ? (
                <Moon className="size-4" />
              ) : (
                <Sun className="size-4" />
              )}
              <span className="sr-only">Toggle theme</span>
            </Button>

            {isCustomer && (
              <Button 
                variant="outline" 
                onClick={onCartClick} 
                className="relative rounded-full hover:bg-[#f8ede3] dark:hover:bg-[#2d2420] border-[#e8d5c4] dark:border-[#3d342f]"
              >
                <ShoppingCart className="size-4 text-[#8b6f47] dark:text-[#c4a57b]" />
                <AnimatePresence>
                  {cartItemCount > 0 && (
                    <motion.span
                      key="cart-badge"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -top-2 -right-2 bg-gradient-to-br from-[#8b6f47] to-[#a68357] text-white rounded-full min-w-[20px] h-5 flex items-center justify-center px-1.5 shadow-lg"
                    >
                      <motion.span
                        key={cartItemCount}
                        initial={{ scale: 1.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 500, damping: 25 }}
                      >
                        {cartItemCount}
                      </motion.span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </Button>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2">
                  <User className="size-4" />
                  {user?.name}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span>{user?.name}</span>
                    <span className="text-xs text-muted-foreground">{user?.email}</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {isCustomer && onProfileClick && (
                  <DropdownMenuItem onClick={onProfileClick}>
                    <UserCircle className="size-4 mr-2" />
                    My Profile
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={logout} className="text-destructive">
                  <LogOut className="size-4 mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </nav>
  );
}
