import { Type } from 'src/domain/entities/type.entity'
import DateHelper from 'src/helpers/date.helper'
import Dv360FieldHelper from './dv360.field.helper'

export default class Dv360AthenaQueryHelper {
  static buildStateQuery(
    insertionOrderId: string,
    startDate: Date,
    endDate: Date,
    type: Type,
    campaignId: string,
  ): string {
    const initialDate = DateHelper.formatDate(startDate)
    const finalDate = DateHelper.formatDate(endDate)
    const videoField = Dv360FieldHelper.getVideoField(type)

    return `
            SELECT   
                CASE 
                    WHEN region = 'Unknown' THEN 'Desconhecido'
                    WHEN region = 'Federal District' THEN 'Distrito Federal'
                    ELSE region
                END AS name,             
                SUM(impressions) AS impressions,
                CAST(SUM(revenue_adv_currency) AS DECIMAL(10, 2)) AS budget,
                SUM(clicks) AS clicks,
                CAST(SUM(trueview_views) AS DECIMAL(10, 2)) AS trueViews,
                COALESCE(
                    CAST(NULLIF(SUM(revenue_adv_currency), 0) / NULLIF(SUM(${videoField}), 0) AS DECIMAL(10,2)), 
                    0
                ) AS cpv,
                COALESCE(
                    CAST(NULLIF(SUM(revenue_adv_currency), 0) / NULLIF(SUM(impressions), 0) * 1000 AS DECIMAL(10, 2)), 
                    0
                ) AS cpm,
                COALESCE(
                    CAST(SUM(clicks) AS DOUBLE) / NULLIF(SUM(impressions), 0) * 100, 
                    0
                )  AS ctr,                
                COALESCE(
                    CAST(NULLIF(SUM(revenue_adv_currency), 0) / NULLIF(SUM(clicks), 0) AS DECIMAL(10, 2)), 
                    0
                ) AS cpc,
                COALESCE(
                    CAST(
                        (CASE 
                            WHEN SUM(impressions) > 0 AND SUM(starts_video) > 0 
                            THEN (CAST(SUM(${videoField}) AS DOUBLE) / NULLIF(SUM(impressions), 0)) * 100 
                            ELSE NULL 
                        END)
                        AS DECIMAL(10,2)
                    ), 
                    0
                ) AS vcr,
                SUM(complete_views_video) AS videoCompletions,
                COALESCE(
                    CAST(
                        (CAST(SUM(active_view_viewable_impressions) AS DOUBLE) / NULLIF(SUM(active_view_measurable_impressions), 0)) * 100 
                        AS DECIMAL(10,2)
                    ), 
                    0
                ) AS viewability,
                SUM(COALESCE(starts_audio, 0)) AS startsAudio,
                SUM(COALESCE(first_quartile_audio, 0)) AS audio25Completions,
                SUM(COALESCE(midpoint_audio, 0)) AS audio50Completions,
                SUM(COALESCE(third_quartile_audio, 0)) AS audio75Completions,
                SUM(COALESCE(complete_listens_audio, 0)) AS audioCompletions,
                COALESCE(
                    CAST(
                        (NULLIF(SUM(complete_listens_audio), 0) / NULLIF(SUM(impressions), 0)) * 100
                        AS DECIMAL(10,2)
                    ), 
                    0
                ) AS acr,
                COALESCE(
                    CAST((NULLIF(SUM(revenue_adv_currency), 0) / NULLIF(SUM(complete_listens_audio), 0)) AS DECIMAL(10, 5)), 
                    0
                ) AS ecpcl,
                COALESCE(
                    CAST((NULLIF(SUM(revenue_adv_currency), 0) / NULLIF(SUM(total_conversions), 0)) AS DECIMAL(10,3)), 
                    0
                ) AS cpa,
                COALESCE(
                    CAST(SUM(total_conversions) AS DECIMAL(10, 0)), 
                    0
                ) AS conversions
            FROM 
                region
            WHERE 
                insertion_order_id = '${insertionOrderId}' AND
                report_id = '${campaignId}' AND
                DATE_PARSE(date, '%Y/%m/%d') >= DATE '${initialDate}' AND
                DATE_PARSE(date, '%Y/%m/%d') <= DATE '${finalDate}'
            GROUP BY region
            ORDER BY budget DESC
            LIMIT 10;
        `
  }

  static buildCityQuery(
    insertionOrderId: string,
    startDate: Date,
    endDate: Date,
    type: Type,
    campaignId: string,
  ): string {
    const initialDate = DateHelper.formatDate(startDate)
    const finalDate = DateHelper.formatDate(endDate)
    const videoField = Dv360FieldHelper.getVideoField(type)
    return `
    SELECT   
        CASE 
            WHEN SPLIT_PART(city, ',', 1) = 'Unknown' THEN 'Desconhecido'
            ELSE SPLIT_PART(city, ',', 1)
        END AS name,       
        COALESCE(SUM(impressions), 0) AS impressions,
        COALESCE(SUM(clicks), 0) AS clicks,
        COALESCE(CAST(SUM(revenue_adv_currency) AS DECIMAL(10, 2)), 0) AS budget,
        COALESCE(CAST(SUM(trueview_views) AS DECIMAL(10, 2)), 0) AS trueViews,
        COALESCE(
            CAST(SUM(revenue_adv_currency) AS DOUBLE) / NULLIF(SUM(${videoField}), 0), 
            0
        ) AS cpv,
        COALESCE(
            CAST(SUM(revenue_adv_currency) AS DOUBLE) / NULLIF(SUM(impressions), 0) * 1000, 
            0
        ) AS cpm,
        COALESCE(
            CAST(SUM(clicks) AS DOUBLE) / NULLIF(SUM(impressions), 0) * 100, 
            0
        ) AS ctr,
        COALESCE(
            CAST(SUM(revenue_adv_currency) AS DOUBLE) / NULLIF(SUM(clicks), 0), 
            0
        ) AS cpc,
        COALESCE(
            CASE 
                WHEN SUM(impressions) > 0 AND SUM(starts_video) > 0 
                THEN CAST(SUM(${videoField}) AS DOUBLE) / NULLIF(SUM(impressions), 0) * 100 
                ELSE 0 
            END, 
            0
        ) AS vcr,
        COALESCE(SUM(complete_views_video), 0) AS videoCompletions,
        COALESCE(
            CAST(SUM(active_view_viewable_impressions) AS DOUBLE) / NULLIF(SUM(active_view_measurable_impressions), 0) * 100, 
            0
        ) AS viewability,
        COALESCE(SUM(COALESCE(starts_audio, 0)), 0) AS startsAudio,
        COALESCE(SUM(COALESCE(first_quartile_audio, 0)), 0) AS audio25Completions,
        COALESCE(SUM(COALESCE(midpoint_audio, 0)), 0) AS audio50Completions,
        COALESCE(SUM(COALESCE(third_quartile_audio, 0)), 0) AS audio75Completions,
        COALESCE(SUM(COALESCE(complete_listens_audio, 0)), 0) AS audioCompletions,
        COALESCE(
            CAST(SUM(complete_listens_audio) AS DOUBLE) / NULLIF(SUM(impressions), 0) * 100, 
            0
        ) AS acr,
        COALESCE(
            CAST(SUM(revenue_adv_currency) AS DOUBLE) / NULLIF(SUM(complete_listens_audio), 0), 
            0
        ) AS ecpcl,
        COALESCE(
            CAST(SUM(revenue_adv_currency) AS DOUBLE) / NULLIF(SUM(total_conversions), 0), 
            0
        ) AS cpa,
        COALESCE(SUM(total_conversions), 0) AS conversions
    FROM 
        city
    WHERE 
                        insertion_order_id = '${insertionOrderId}' AND
                report_id = '${campaignId}' AND
        DATE_PARSE(date, '%Y/%m/%d') >= DATE '${initialDate}' AND
        DATE_PARSE(date, '%Y/%m/%d') <= DATE '${finalDate}'
    GROUP BY SPLIT_PART(city, ',', 1)
    ORDER BY budget DESC
    LIMIT 10;
    `
  }

  static buildDeviceQuery(
    insertionOrderId: string,
    startDate: Date,
    endDate: Date,
    campaignId: string,
  ): string {
    const initialDate = DateHelper.formatDate(startDate)
    const finalDate = DateHelper.formatDate(endDate)
    return `
    SELECT   
        CASE 
            WHEN SPLIT_PART(device_type, ',', 1) = 'Unknown' THEN 'Desconhecido'
            ELSE SPLIT_PART(device_type, ',', 1)
        END AS name,       
        SUM(impressions) AS impressions,
        SUM(clicks) AS clicks,
        CAST(SUM(revenue_adv_currency) AS DECIMAL(10, 2)) AS budget,
        CAST(SUM(trueview_views) AS DECIMAL(10, 2)) AS trueViews,
        COALESCE(
            CAST((CAST(SUM(revenue_adv_currency) AS DOUBLE) / NULLIF(CAST(SUM(trueview_views) as DOUBLE), 0)) AS DECIMAL(10,2)), 
            0
        ) as cpv,
        COALESCE(
            CAST(SUM(revenue_adv_currency) / NULLIF(SUM(impressions), 0) * 1000 AS DECIMAL(10, 2)), 
            0
        ) AS cpm,
        CAST((CAST(SUM(clicks) AS DOUBLE) / CAST(SUM(impressions) as DOUBLE)) * 100 AS DECIMAL(10,2)) as ctr,
        COALESCE(CAST(SUM(revenue_adv_currency) / NULLIF(SUM(clicks), 0) AS DECIMAL(10, 2)), 0) AS cpc,  
        COALESCE(
            CAST(
                (CASE 
                    WHEN SUM(impressions) > 0 AND SUM(starts_video) > 0 
                    THEN (CAST(SUM(complete_views_video) AS DOUBLE) / NULLIF(SUM(impressions), 0)) * 100 
                    ELSE NULL 
                END)
                AS DECIMAL(10,2)
            ), 
            0
        ) AS vcr,    
        SUM(complete_views_video) as videoCompletions
    FROM 
        device
    WHERE 
                        insertion_order_id = '${insertionOrderId}' AND
                report_id = '${campaignId}' AND
        DATE_PARSE(date, '%Y/%m/%d') >= DATE '${initialDate}' AND
        DATE_PARSE(date, '%Y/%m/%d') <= DATE '${finalDate}'
    GROUP BY device_type
    ORDER BY budget DESC
    LIMIT 10;
    `
  }

  static buildAdQuery(
    insertionOrderId: string,
    startDate: Date,
    endDate: Date,
    type: Type,
    campaignId: string,
  ): string {
    const initialDate = DateHelper.formatDate(startDate)
    const finalDate = DateHelper.formatDate(endDate)
    const videoField = Dv360FieldHelper.getVideoField(type)
    return `
    SELECT   
        youtube_ad AS name,
        SUM(impressions) AS impressions,
        CAST(SUM(revenue_adv_currency) AS DECIMAL(10, 2)) AS budget,
        COALESCE(CAST(SUM(revenue_adv_currency) / NULLIF(SUM(clicks), 0) AS DECIMAL(10, 2)), 0) AS cpc,
        CAST(SUM(trueview_views) AS DECIMAL(10, 2)) AS trueViews,
        SUM(complete_views_video) AS videoCompletions,
        CAST((CAST(SUM(clicks) AS DOUBLE) / CAST(SUM(impressions) as DOUBLE)) * 100 AS DECIMAL(10,2)) as ctr,
        COALESCE(
            CAST((CAST(SUM(revenue_adv_currency) AS DOUBLE) / NULLIF(CAST(SUM(${videoField}) as DOUBLE), 0)) AS DECIMAL(10,2)), 
            0
        ) as cpv,
        COALESCE(
            CAST(
                SUM(revenue_adv_currency) / NULLIF(SUM(impressions), 0) * 1000
            AS DECIMAL(10, 2)),
            0
        ) AS cpm,
        SUM(clicks) AS clicks
    FROM 
        ad
    WHERE 
        insertion_order_id = '${insertionOrderId}' AND
        report_id = '${campaignId}' AND
        DATE_PARSE(date, '%Y/%m/%d') >= DATE '${initialDate}' AND
        DATE_PARSE(date, '%Y/%m/%d') <= DATE '${finalDate}'
    GROUP BY youtube_ad
    ORDER BY budget DESC
    LIMIT 10;
    `
  }

  static buildChannelQuery(
    insertionOrderId: string,
    startDate: Date,
    endDate: Date,
    campaignId: string,
  ): string {
    const initialDate = DateHelper.formatDate(startDate)
    const finalDate = DateHelper.formatDate(endDate)

    return `
    SELECT   
        youtube_channel AS name,
        SUM(impressions) AS impressions,
        CAST(SUM(revenue_adv_currency) AS DECIMAL(10, 2)) AS budget,
        CAST(SUM(trueview_views) AS DECIMAL(10, 2)) AS trueViews,
        
        COALESCE(
            CAST(
                SUM(revenue_adv_currency) / NULLIF(SUM(trueview_views), 0)
            AS DECIMAL(10, 2)),
            0
        ) AS cpv,
        
        COALESCE(
            CAST(
                SUM(revenue_adv_currency) / NULLIF(SUM(impressions), 0) * 1000
            AS DECIMAL(10, 2)),
            0
        ) AS cpm

    FROM 
        channel
    WHERE 
                        insertion_order_id = '${insertionOrderId}' AND
                report_id = '${campaignId}' AND
        DATE_PARSE(date, '%Y/%m/%d') >= DATE '${initialDate}' AND
        DATE_PARSE(date, '%Y/%m/%d') <= DATE '${finalDate}'
    GROUP BY youtube_channel
    ORDER BY budget DESC
    LIMIT 10;
    `
  }

  static buildStrategyQuery(
    insertionOrderId: string,
    startDate: Date,
    endDate: Date,
    type: Type,
    campaignId: string,
  ): string {
    const initialDate = DateHelper.formatDate(startDate)
    const finalDate = DateHelper.formatDate(endDate)
    const videoField = Dv360FieldHelper.getVideoField(type)

    return `SELECT
            line_item as name,
            CAST(SUM(revenue_adv_currency) AS DECIMAL(10, 2)) AS budget,
            SUM(impressions) AS impressions,
            CAST(COALESCE(SUM(revenue_adv_currency) / NULLIF(SUM(impressions), 0) * 1000, 0) AS DECIMAL(10, 2)) AS cpm,
            SUM(clicks) AS clicks,
            CAST(COALESCE((CAST(SUM(clicks) AS DOUBLE) / NULLIF(SUM(impressions), 0)) * 100, 0) AS DECIMAL(10,2)) as ctr,
            COALESCE(CAST(SUM(revenue_adv_currency) / NULLIF(SUM(clicks), 0) AS DECIMAL(10, 2)), 0) AS cpc,
            SUM(complete_views_video) AS videoCompletions,
            COALESCE(
                CAST(
                    (CASE 
                        WHEN SUM(impressions) > 0 AND SUM(starts_video) > 0 
                        THEN (CAST(SUM(${videoField}) AS DOUBLE) / NULLIF(SUM(impressions), 0)) * 100 
                        ELSE 0 
                    END)
                    AS DECIMAL(10,2)
                ), 
                0
            ) AS vcr,
            COALESCE(
                CAST(COALESCE(SUM(revenue_adv_currency) / NULLIF(SUM(${videoField}), 0), 0) AS DECIMAL(10,2)), 
                0
            ) as cpv,
            COALESCE(
                CAST(COALESCE((CAST(SUM(active_view_viewable_impressions) AS DOUBLE) / NULLIF(SUM(active_view_measurable_impressions), 0)) * 100, 0) AS DECIMAL(10,2)), 
                0
            ) AS viewability,
            SUM(COALESCE(starts_audio, 0)) AS startsAudio,
            SUM(COALESCE(first_quartile_audio, 0)) AS audio25Completions,
            SUM(COALESCE(midpoint_audio, 0)) AS audio50Completions,
            SUM(COALESCE(third_quartile_audio, 0)) AS audio75Completions,
            SUM(COALESCE(complete_listens_audio, 0)) AS audioCompletions,
            COALESCE(
                CAST(
                    (NULLIF(SUM(complete_listens_audio), 0) / NULLIF(CAST(SUM(impressions) AS DOUBLE), 0)) * 100
                    AS DECIMAL(10,2)
                ), 
                0
            ) AS acr,
            COALESCE(
                CAST(COALESCE(NULLIF(SUM(revenue_adv_currency), 0) / NULLIF(SUM(complete_listens_audio), 0), 0) AS DECIMAL(10, 5)), 
                0
            ) AS ecpcl,
            COALESCE(
                CAST(COALESCE((CAST(SUM(revenue_adv_currency) AS DOUBLE) / NULLIF(CAST(SUM(total_conversions) AS DOUBLE), 0)), 0) AS DECIMAL(10,3)), 
                0
            ) as cpa,
            COALESCE(
                CAST(SUM(total_conversions) AS DECIMAL(10, 0)), 
                0
            ) AS conversions
        FROM 
            strategy
        WHERE 
                            insertion_order_id = '${insertionOrderId}' AND
                report_id = '${campaignId}' AND
            DATE_PARSE(date, '%Y/%m/%d') >= DATE '${initialDate}' AND
            DATE_PARSE(date, '%Y/%m/%d') <= DATE '${finalDate}'
        GROUP BY 
            line_item
        ORDER BY budget DESC`
  }

  static buildFormatQuery(
    insertionOrderId: string,
    startDate: Date,
    endDate: Date,
    type: Type,
    campaignId: string,
  ): string {
    const initialDate = DateHelper.formatDate(startDate)
    const finalDate = DateHelper.formatDate(endDate)
    const videoField = Dv360FieldHelper.getVideoField(type)

    return `SELECT
            CASE 
                WHEN creative = 'Unknown' THEN 'Desconhecido'
                ELSE creative
            END AS name,               
            CAST(SUM(revenue_adv_currency) AS DECIMAL(10, 2)) AS budget,
            SUM(impressions) AS impressions,
            CAST(COALESCE(SUM(revenue_adv_currency) / NULLIF(SUM(impressions), 0) * 1000, 0) AS DECIMAL(10, 2)) AS cpm,
            SUM(clicks) AS clicks,
            CAST(COALESCE((CAST(SUM(clicks) AS DOUBLE) / NULLIF(SUM(impressions), 0)) * 100, 0) AS DECIMAL(10,2)) as ctr,
            COALESCE(CAST(SUM(revenue_adv_currency) / NULLIF(SUM(clicks), 0) AS DECIMAL(10, 2)), 0) AS cpc,
            SUM(complete_views_video) as videoCompletions,
            COALESCE(
                CAST(
                    (CASE 
                        WHEN SUM(impressions) > 0 AND SUM(starts_video) > 0 
                        THEN (CAST(SUM(complete_views_video) AS DOUBLE) / NULLIF(SUM(impressions), 0)) * 100 
                        ELSE 0 
                    END)
                    AS DECIMAL(10,2)
                ), 
                0
            ) AS vcr,
            COALESCE(
                CAST(COALESCE(SUM(revenue_adv_currency) / NULLIF(SUM(${videoField}), 0), 0) AS DECIMAL(10,2)), 
                0
            ) as cpv,
            COALESCE(
                CAST(COALESCE((CAST(SUM(active_view_viewable_impressions) AS DOUBLE) / NULLIF(SUM(active_view_measurable_impressions), 0)) * 100, 0) AS DECIMAL(10,2)), 
                0
            ) AS viewability,
            COALESCE(
                CAST(COALESCE((CAST(SUM(revenue_adv_currency) AS DOUBLE) / NULLIF(CAST(SUM(total_conversions) AS DOUBLE), 0)), 0) AS DECIMAL(10,3)), 
                0
            ) as cpa,
            COALESCE(
                CAST(SUM(total_conversions) AS DECIMAL(10, 0)), 
                0
            ) AS conversions
        FROM 
            format
        WHERE 
                            insertion_order_id = '${insertionOrderId}' AND
                report_id = '${campaignId}' AND
            DATE_PARSE(date, '%Y/%m/%d') >= DATE '${initialDate}' AND
            DATE_PARSE(date, '%Y/%m/%d') <= DATE '${finalDate}'
        GROUP BY 
           creative
        ORDER BY budget DESC`
  }

  static buildCreativeQuery(
    insertionOrderId: string,
    startDate: Date,
    endDate: Date,
    type: Type,
    campaignId: string,
  ): string {
    const initialDate = DateHelper.formatDate(startDate)
    const finalDate = DateHelper.formatDate(endDate)
    const videoField = Dv360FieldHelper.getVideoField(type)

    return `SELECT
      TRIM(REGEXP_REPLACE(
        REGEXP_REPLACE(creative, ' - [0-9]+\\s*[xX]\\s*[0-9]+', ''),  
        ' \\(\\d+\\)', ''  
      )) AS name,            
      CAST(SUM(revenue_adv_currency) AS DECIMAL(10, 2)) AS budget,
      SUM(impressions) AS impressions,
      CASE 
          WHEN SUM(impressions) > 0 THEN CAST(SUM(revenue_adv_currency) / SUM(impressions) * 1000 AS DECIMAL(10, 2)) 
          ELSE 0 
      END AS cpm,
      SUM(clicks) AS clicks,
      COALESCE(
          CAST(SUM(clicks) AS DOUBLE) / NULLIF(SUM(impressions), 0) * 100, 
          0
      )  AS ctr,
      CASE 
          WHEN SUM(clicks) > 0 THEN CAST(SUM(revenue_adv_currency) / SUM(clicks) AS DECIMAL(10, 2)) 
          ELSE 0 
      END AS cpc,
      CASE 
          WHEN SUM(${videoField}) > 0 THEN CAST(SUM(revenue_adv_currency) / SUM(${videoField}) AS DECIMAL(10,2)) 
          ELSE 0 
      END AS cpv,
      SUM(complete_views_video) AS videoCompletions,
      COALESCE(
            CAST(
                (CAST(SUM(active_view_viewable_impressions) AS DOUBLE) / NULLIF(SUM(active_view_measurable_impressions), 0)) * 100 
                AS DECIMAL(10,2)
            ), 
            0
      ) AS viewability,
      COALESCE(
            CAST(
                (CASE 
                    WHEN SUM(impressions) > 0 AND SUM(starts_video) > 0 
                    THEN (CAST(SUM(${videoField}) AS DOUBLE) / NULLIF(SUM(impressions), 0)) * 100 
                    ELSE NULL 
                END)
                AS DECIMAL(10,2)
            ), 
            0
      ) AS vcr,
      SUM(COALESCE(starts_audio, 0)) AS audioStarts,
      SUM(COALESCE(first_quartile_audio, 0)) AS audio25Completions,
      SUM(COALESCE(midpoint_audio, 0)) AS audio50Completions,
      SUM(COALESCE(third_quartile_audio, 0)) AS audio75Completions,
      SUM(COALESCE(complete_listens_audio, 0)) AS audioCompletions,
      CASE 
          WHEN SUM(impressions) > 0 THEN 
              CAST((SUM(complete_listens_audio) / SUM(impressions)) * 100 AS DECIMAL(10,2)) 
          ELSE 0 
      END AS acr,
      CASE 
          WHEN SUM(complete_listens_audio) > 0 THEN 
              CAST(SUM(revenue_adv_currency) / SUM(complete_listens_audio) AS DECIMAL(10, 5)) 
          ELSE 0 
      END AS ecpcl,
      COALESCE(
        CAST((CAST(SUM(revenue_adv_currency) AS DOUBLE) / NULLIF(CAST(SUM(total_conversions) AS DOUBLE), 0)) AS DECIMAL(10,3)), 
        0
      ) as cpa,
      COALESCE(CAST(SUM(total_conversions) AS DECIMAL(10, 0)), 0) AS conversions
    FROM creative
    WHERE 
      insertion_order_id = '${insertionOrderId}' AND
      report_id = '${campaignId}' AND
      DATE_PARSE(date, '%Y/%m/%d') >= DATE '${initialDate}' AND
      DATE_PARSE(date, '%Y/%m/%d') <= DATE '${finalDate}'
    GROUP BY 
      TRIM(REGEXP_REPLACE(
        REGEXP_REPLACE(creative, ' - [0-9]+\\s*[xX]\\s*[0-9]+', ''), 
        ' \\(\\d+\\)', ''
      )) 
    ORDER BY budget DESC`
  }

  static buildSitesQuery(
    insertionOrderId: string,
    startDate: Date,
    endDate: Date,
    type: Type,
    campaignId: string,
  ): string {
    const initialDate = DateHelper.formatDate(startDate)
    const finalDate = DateHelper.formatDate(endDate)
    const videoField = Dv360FieldHelper.getVideoField(type)

    return `
        SELECT
            app_url AS name,
            CAST((CAST(SUM(clicks) AS DOUBLE) / NULLIF(CAST(SUM(impressions) AS DOUBLE), 0)) * 100 AS DECIMAL(10,2)) AS ctr,
            SUM(impressions) AS impressions,
            CAST(SUM(revenue_adv_currency) AS DECIMAL(10, 2)) AS budget,
            SUM(clicks) AS clicks,
            CAST(SUM(trueview_views) AS DECIMAL(10, 2)) AS trueViews,
            COALESCE(
                CAST(
                    (CASE WHEN SUM(${videoField}) > 0 THEN SUM(revenue_adv_currency) / SUM(${videoField}) ELSE NULL END)
                    AS DECIMAL(10,2)
                ), 
                0
            ) AS cpv,
            COALESCE(
                CAST(
                    (CASE WHEN SUM(impressions) > 0 THEN (SUM(revenue_adv_currency) / SUM(impressions)) * 1000 ELSE NULL END)
                    AS DECIMAL(10,2)
                ), 
                0
            ) AS cpm,
            COALESCE(
                CAST(
                    (CASE WHEN SUM(clicks) > 0 THEN SUM(revenue_adv_currency) / SUM(clicks) ELSE NULL END)
                    AS DECIMAL(10,2)
                ), 
                0
            ) AS cpc,
            COALESCE(
                CAST(
                    (CASE 
                        WHEN SUM(impressions) > 0 AND SUM(starts_video) > 0 
                        THEN (CAST(SUM(${videoField}) AS DOUBLE) / NULLIF(SUM(impressions), 0)) * 100 
                        ELSE NULL 
                    END)
                    AS DECIMAL(10,2)
                ), 
                0
            ) AS vcr,
            SUM(complete_views_video) AS videoCompletions,
            COALESCE(
                CAST(
                    (CAST(SUM(active_view_viewable_impressions) AS DOUBLE) / NULLIF(SUM(active_view_measurable_impressions), 0)) * 100 
                    AS DECIMAL(10,2)
                ), 
                0
            ) AS viewability,
            COALESCE(
                CAST((CAST(SUM(revenue_adv_currency) AS DOUBLE) / NULLIF(CAST(SUM(total_conversions) AS DOUBLE), 0)) AS DECIMAL(10,3)), 
                0
            ) as cpa,
            COALESCE(
                CAST(SUM(total_conversions) AS DECIMAL(10, 0)), 
                0
            ) AS conversions
        FROM 
            website
        WHERE 
                            insertion_order_id = '${insertionOrderId}' AND
                report_id = '${campaignId}' AND
            DATE_PARSE(date, '%Y/%m/%d') >= DATE '${initialDate}' AND
            DATE_PARSE(date, '%Y/%m/%d') <= DATE '${finalDate}'
        GROUP BY 
            app_url
        ORDER BY 
            budget DESC
        LIMIT 10`
  }

  static buildDevicePercentageQuery(
    insertionOrderId: string,
    startDate: Date,
    endDate: Date,
    campaignId: string,
  ): string {
    const initialDate = DateHelper.formatDate(startDate)
    const finalDate = DateHelper.formatDate(endDate)

    return `
    WITH TotalImpressions AS (
        SELECT 
            SUM(impressions) AS total_impressions
        FROM device
        WHERE 
                            insertion_order_id = '${insertionOrderId}' AND
                report_id = '${campaignId}' AND
            DATE_PARSE(date, '%Y/%m/%d') >= DATE '${initialDate}' AND
            DATE_PARSE(date, '%Y/%m/%d') <= DATE '${finalDate}'
    )

    SELECT 
        device_type AS name,
        SUM(impressions) AS impressions,
    ROUND((SUM(impressions) * 100.0 / (SELECT total_impressions FROM TotalImpressions)), 3) AS percentage
    FROM device
    WHERE 
        insertion_order_id = '${insertionOrderId}' AND
        report_id = '${campaignId}' AND
        DATE_PARSE(date, '%Y/%m/%d') >= DATE '${initialDate}' AND
        DATE_PARSE(date, '%Y/%m/%d') <= DATE '${finalDate}'
    GROUP BY device_type`
  }

  static buildBasicQuery(
    insertionOrderId: string,
    startDate: Date,
    endDate: Date,
    type: Type,
    campaignId: string,
  ): string {
    const initialDate = DateHelper.formatDate(startDate)
    const finalDate = DateHelper.formatDate(endDate)
    const videoField = Dv360FieldHelper.getVideoField(type)
    return `
    SELECT
        SUM(starts_video) as videoStarts,
        SUM(first_quartile_views_video) as video25Completions,
        SUM(midpoint_views_video) as video50Completions,
        SUM(third_quartile_views_video) as video75Completions,
        SUM(complete_views_video) as videoCompletions,
        SUM(trueview_views) as trueViews,
        COALESCE(
            CAST(
                (CASE 
                    WHEN SUM(impressions) > 0 AND SUM(starts_video) > 0 
                    THEN (CAST(SUM(${videoField}) AS DOUBLE) / NULLIF(SUM(impressions), 0)) * 100 
                    ELSE NULL 
                END)
                AS DECIMAL(10,2)
            ), 
            0
        ) AS vcr,
        COALESCE(
            CAST((CAST(SUM(revenue_adv_currency) AS DOUBLE) / NULLIF(CAST(SUM(${videoField}) as DOUBLE), 0)) AS DECIMAL(10,3)), 
            0
        ) as cpv,
        COALESCE(
            CAST(
                (CAST(SUM(active_view_viewable_impressions) AS DOUBLE) / NULLIF(SUM(active_view_measurable_impressions), 0)) * 100 
                AS DECIMAL(10,2)
            ), 
            0
        ) AS viewability,
        CAST(SUM(revenue_adv_currency) AS DECIMAL(10, 3)) AS budget,
        SUM(impressions) AS impressions,
        CAST(SUM(revenue_adv_currency) / NULLIF(SUM(impressions), 0) * 1000 AS DECIMAL(10, 3)) AS cpm,
        SUM(clicks) AS clicks,
        CAST((CAST(SUM(clicks) AS DOUBLE) / CAST(SUM(impressions) as DOUBLE)) * 100 AS DECIMAL(10,3)) as ctr,
        CAST((CAST(SUM(trueview_views) AS DOUBLE) / CAST(SUM(impressions) as DOUBLE)) * 100 AS DECIMAL(10,3)) as trueViewsRate,
        COALESCE(CAST(SUM(revenue_adv_currency) / NULLIF(SUM(clicks), 0) AS DECIMAL(10, 3)), 0) AS cpc,
        SUM(COALESCE(starts_audio, 0)) AS audioStarts,
        SUM(COALESCE(first_quartile_audio, 0)) AS audio25Completions,
        SUM(COALESCE(midpoint_audio, 0)) AS audio50Completions,
        SUM(COALESCE(third_quartile_audio, 0)) AS audio75Completions,
        SUM(COALESCE(complete_listens_audio, 0)) AS audioCompletions,
        COALESCE(
            CAST(
                (NULLIF(SUM(complete_listens_audio), 0) / NULLIF(CAST(SUM(impressions) AS DOUBLE), 0)) * 100
                AS DECIMAL(10,2)
            ), 
            0
        ) AS acr,
        COALESCE(
            CAST((NULLIF(SUM(revenue_adv_currency), 0) / NULLIF(SUM(complete_listens_audio), 0)) AS DECIMAL(10, 5)), 
            0
        ) AS ecpcl,
        COALESCE(
            CAST((CAST(SUM(revenue_adv_currency) AS DOUBLE) / NULLIF(CAST(SUM(total_conversions) AS DOUBLE), 0)) AS DECIMAL(10,3)), 
            0
        ) as cpa,
        COALESCE(
            CAST(SUM(total_conversions) AS DECIMAL(10, 0)), 
            0
        ) AS conversions
    FROM 
        daily
    WHERE 
        insertion_order_id = '${insertionOrderId}' AND
        report_id = '${campaignId}' AND
        DATE_PARSE(date, '%Y/%m/%d') >= DATE '${initialDate}' AND
        DATE_PARSE(date, '%Y/%m/%d') <= DATE '${finalDate}'
    LIMIT 1`
  }

  static buildDailyQuery(
    insertionOrderId: string,
    startDate: Date,
    endDate: Date,
    type: Type,
    campaignId: string,
  ): string {
    const initialDate = DateHelper.formatDate(startDate)
    const finalDate = DateHelper.formatDate(endDate)
    const videoField = Dv360FieldHelper.getVideoField(type)
    return `
    SELECT
        date as date,
        COALESCE(
            CAST((CAST(SUM(revenue_adv_currency) AS DOUBLE) / NULLIF(CAST(SUM(${videoField}) as DOUBLE), 0)) AS DECIMAL(10,3)), 
            0
        ) as cpv,
        COALESCE(
            CAST((CAST(SUM(revenue_adv_currency) AS DOUBLE) / NULLIF(CAST(SUM(clicks) as DOUBLE), 0)) AS DECIMAL(10,3)), 
            0
        ) as cpc,
        COALESCE(
            CAST(SUM(revenue_adv_currency) / NULLIF(SUM(impressions), 0) * 1000 AS DECIMAL(10, 3)), 
            0
        ) AS cpm,
        COALESCE(
            CAST(
                (CAST(SUM(active_view_viewable_impressions) AS DOUBLE) / NULLIF(SUM(active_view_measurable_impressions), 0)) * 100 
                AS DECIMAL(10,2)
            ), 
            0
        ) AS viewability,
        COALESCE(
            CAST((NULLIF(SUM(revenue_adv_currency), 0) / NULLIF(SUM(complete_listens_audio), 0)) AS DECIMAL(10, 5)), 
            0
        ) AS ecpcl,
        COALESCE(
            CAST((CAST(SUM(revenue_adv_currency) AS DOUBLE) / NULLIF(CAST(SUM(total_conversions) AS DOUBLE), 0)) AS DECIMAL(10,3)), 
            0
        ) as cpa
    FROM 
        daily
    WHERE 
        insertion_order_id = '${insertionOrderId}' AND
        report_id = '${campaignId}' AND
        DATE_PARSE(date, '%Y/%m/%d') >= DATE '${initialDate}' AND
        DATE_PARSE(date, '%Y/%m/%d') <= DATE '${finalDate}'
    GROUP BY date
    ORDER BY date ASC`
  }

  static buildAdGroupReportQuery(
    insertionOrderId: string,
    startDate: Date,
    endDate: Date,
    type: Type,
    campaignId: string,
  ): string {
    const initialDate = DateHelper.formatDate(startDate)
    const finalDate = DateHelper.formatDate(endDate)
    const videoField = Dv360FieldHelper.getVideoField(type)

    return `
        SELECT   
            line_tem as name,
            CAST(SUM(revenue_adv_currency) AS DECIMAL(10, 2)) AS budget,
            SUM(impressions) AS impressions,
            CAST(SUM(revenue_adv_currency) / NULLIF(SUM(impressions), 0) * 1000 AS DECIMAL(10, 2)) AS cpm,
            SUM(clicks) AS clicks,
            CAST((CAST(SUM(clicks) AS DOUBLE) / CAST(SUM(impressions) as DOUBLE)) * 100 AS DECIMAL(10,2)) as ctr,
            COALESCE(CAST(SUM(revenue_adv_currency) / NULLIF(SUM(clicks), 0) AS DECIMAL(10, 2)), 0) AS cpc,
            SUM(complete_views_video) AS videoCompletions,
            CAST(SUM(trueview_views) AS DECIMAL(10, 2)) AS trueViews,
            COALESCE(
                TRY_CAST(
                    (CASE 
                        WHEN SUM(impressions) > 0 AND SUM(starts_video) > 0 
                        THEN (CAST(SUM(${videoField}) AS DOUBLE) / NULLIF(SUM(impressions), 0)) * 100 
                        ELSE NULL 
                    END)
                    AS DECIMAL(10,2)
                ), 
                0
            ) AS vcr,
            COALESCE(
                TRY_CAST(
                    (CAST(SUM(revenue_adv_currency) AS DOUBLE) / NULLIF(CAST(SUM(${videoField}) as DOUBLE), 0))
                    AS DECIMAL(10,2)
                ), 
                0
            ) as cpv
        FROM 
            adgroup
        WHERE 
            insertion_order_id = '${insertionOrderId}' AND
            report_id = '${campaignId}' AND
            DATE_PARSE(date, '%Y/%m/%d') >= DATE '${initialDate}' AND
            DATE_PARSE(date, '%Y/%m/%d') <= DATE '${finalDate}'
        GROUP BY line_tem
        ORDER BY budget DESC
        LIMIT 10;
    `
  }

  static buildReachMetricsQuery(
    insertionOrderId: string,
    campaignId: string,
  ): string {
    return `
    SELECT 
        r.reach,
        COALESCE(
            CAST((d.budget / NULLIF(r.reach, 0)) * 1000 AS DECIMAL(10,3)), 
            0
        ) AS cpma,
        COALESCE(
            CAST(d.impressions / NULLIF(r.reach, 0) AS DECIMAL(10,3)), 
            0
        ) AS frequency
    FROM 
        (SELECT 
            SUM(revenue_adv_currency) AS budget,
            SUM(impressions) AS impressions
        FROM daily
        WHERE insertion_order_id = '${insertionOrderId}' AND report_id = '${campaignId}') d
    JOIN 
        (SELECT SUM(reach) AS reach
        FROM reach
        WHERE insertion_order_id = '${insertionOrderId}' AND
        report_id = '${campaignId}'
        LIMIT 1) r 
    ON 1=1;`
  }

  static buildConversionQuery(
    insertionOrderId: string,
    startDate: Date,
    endDate: Date,
    campaignId: string
  ): string {
    const initialDate = DateHelper.formatDate(startDate)
    const finalDate = DateHelper.formatDate(endDate)
    return `
    SELECT
         COALESCE(
            CAST(SUM(total_conversions)AS DECIMAL(10, 0)), 
            0
        ) AS conversions
    FROM 
        conversion
    WHERE 
        insertion_order_id = '${insertionOrderId}' AND
        report_id = '${campaignId}' AND
        DATE_PARSE(date, '%Y/%m/%d') >= DATE '${initialDate}' AND
        DATE_PARSE(date, '%Y/%m/%d') <= DATE '${finalDate}'`
  }
}
