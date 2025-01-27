import { useSetAtom } from 'jotai';
import { showMenuAtom } from "@/atoms/ui";
import { useEffect } from 'react';
// import { useLocation, useNavigate } from 'react-router-dom';
import { ShowMainButton } from '@/components/MainButton';
import { CongratsIcon } from '@arc/ui/icons/congrats';

export const Congratulations = () => {
  const showMenu = useSetAtom(showMenuAtom);

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ShowMainButton
      title="Continue"
      secondary={{ title: "Contact Support", onClick: () => {} }}
      onClick={() => {}}
    >
      <div className="flex justify-center w-full h-full">
        <div className='flex flex-col items-center justify-center gap-2 w-3/4'>
            <CongratsIcon />
            <div className='font-medium text-title-1'>Congratulations!</div>
            <div className='flex flex-col gap-6'>
                <p className='text-center text-text'>Thank you for your purchase! Your stars are on their way ⭐ </p>
                <p className='text-center text-text'>If you have any questions, please feel free to contact our support team</p>
            </div>
        </div>
      </div>
    </ShowMainButton>
  );
};