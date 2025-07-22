import { BoxText } from '../cards/Card.jsx';
import './Charts.css';
import {variant_summary_chart_footer_legends} from '../../utils/initialData.jsx';

export default function VariantSummary({variant_summary_data}) {
  return (
    <div className='variant_summary_main'>
        <div className='variant_summary_main_body'>
            {
                variant_summary_data?.map((item,index) => {
                    const maxValue = Math.max(item.ok_inspections, item.ng_inspections)
                    return (
                    <div className='variant_summary_main_body_item' key={index}>
                        <p className='variant_summary_main_body_key'>{item?.model_number}</p>
                        <div className='variant_summary_main_body_chart'>
                            <BoxText describe="Percent" value={item?.ok_inspections || 0} maxValue={maxValue || 0} parentClassName={'variant_summary_main_body_chart_parent'} childClassName={'variant_summary_main_body_chart_div ok'}/>
                            <BoxText describe="Percent" value={item?.ng_inspections || 0} maxValue={maxValue || 0} parentClassName={'variant_summary_main_body_chart_parent'} childClassName={'variant_summary_main_body_chart_div ng'}/>
                        </div>
                    </div>
                )})
            }
        </div>
        <div className='variant_summary_main_footer'>
            <div className='variant_summary_main_footer_line'></div>
            <div className='variant_summary_main_footer_item'>
                {
                    variant_summary_chart_footer_legends.map((item,index) => (
                        <BoxText value={item?.value} parentClassName='variant_summary_main_footer_item_div' childClassName={item?.childClassName} key={index}/>
                    ))
                }
            </div>
        </div>
    </div>
  )
}
