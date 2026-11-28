
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';

const StatesCard = ({ bgColor, icon, value, title, subtitle, textColor }) => {
  return (
    <Card
      sx={{
        bgcolor: 'background.paper',
        color: 'text.primary',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 3,
        boxShadow: 1,
        height: '100%'
      }}
    >
      <CardContent>
        <div className='flex items-center justify-between mb-4'>

          <div className={`p-3 rounded-lg ${bgColor}`}>
            {icon}
          </div>

          <Typography
            component="span"
            sx={{
              fontSize: '1.875rem',
              fontWeight: 700,
              color: textColor || 'primary.main'
            }}
          >
            {value}
          </Typography>

        </div>

        <Typography
          sx={{
            color: 'text.primary',
            fontWeight: 600,
            mb: 0.5
          }}
        >
          {title}
        </Typography>

        <Typography
          sx={{
            color: 'text.secondary',
            fontSize: '0.875rem'
          }}
        >
          {subtitle}
        </Typography>

      </CardContent>
    </Card>
  );
};

export default StatesCard;
