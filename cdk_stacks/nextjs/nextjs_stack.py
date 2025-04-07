from constructs import Construct
import json
from aws_cdk import (
    Stack,
    aws_ec2 as _ec2,
    aws_ecs as _ecs,
    aws_iam as _iam,
    aws_ssm as _ssm,
    aws_events_targets as _targets,
    aws_events as _events,
    aws_logs as _logs,
    aws_elasticloadbalancingv2 as _elbv2,
    Duration,
    CfnOutput,
    RemovalPolicy,
)

class nextjs_stack(Stack):

    def __init__(self, 
                 scope: Construct, 
                 construct_id: str,
                 project_name: str,
                 stage: str,
                 **kwargs) -> None:
        super().__init__(scope, construct_id, **kwargs)

        env_account = Stack.of(self).account
        env_region = Stack.of(self).region
        type        = 'website'


        # -------------------------------------------------------------
        # SSM Parameters
        # -------------------------------------------------------------

        kitsa_pre_cicd_infra_vpc = _ec2.Vpc.from_lookup(
            self,
            f"{project_name}-msf-nextjs-stack-vpc-{stage}",
            vpc_id  =   _ssm.StringParameter.value_from_lookup(self, f'/{project_name}/{stage}/cdk/kitsa_pre_cicd_infra/vpc_id'))

        nextauth_url = _ssm.StringParameter.value_for_string_parameter(
            self,
            f"/{project_name}/{stage}/website/nextjs/url/auth",
        )

        # Security Group for accessing resources within VPC
        next_js_alb_fargate_security_group = _ec2.SecurityGroup.from_security_group_id(
            self,
            f"{project_name}-msf-nextjs-ssm-alb-fargate-sg-id-{stage}",
            security_group_id=_ssm.StringParameter.value_for_string_parameter(
                self, 
                f"/{project_name}/{stage}/{type}/sg/nextjs/alb_fargate/sg_id")
        )

        alb_arn         = _ssm.StringParameter.value_for_string_parameter(self, f'/{project_name}/{stage}/{type}/nextjs/alb/arn')
        alb_dns_name    = _ssm.StringParameter.value_for_string_parameter(self, f'/{project_name}/{stage}/{type}/nextjs/alb/dns_name')
        alb_sg_id       = _ssm.StringParameter.value_for_string_parameter(self, f"/{project_name}/{stage}/{type}/sg/nextjs/alb/sg_id")
        acm_arn         = _ssm.StringParameter.value_for_string_parameter(self, f"/{project_name}/{stage}/{type}/acm/arn")


        # -------------------------------------------------------------
        # ECS Cluster, Task Definition, Container
        # -------------------------------------------------------------

        # Create new ECS cluster
        kitsa_nextjs_cluster = _ecs.Cluster(
            self,
            f"{project_name}-msf-nextjs-ecs-cluster-{stage}",
            cluster_name    =   f"{project_name}-msf-nextjs-ecs-cluster-{stage}",
            vpc             =   kitsa_pre_cicd_infra_vpc
        )

        # Create new task definition
        kitsa_nextjs_fargate_task = _ecs.FargateTaskDefinition(
            self,
            f"{project_name}-msf-nextjs-task-definition-{stage}",
            family              =   f"{project_name}-msf-nextjs-task-definition-{stage}",
            memory_limit_mib    =   8192,  # 8GB
            cpu                 =   2048,  # 2 vCPU
            runtime_platform={
                "cpu_architecture"          : _ecs.CpuArchitecture.X86_64,
                "operating_system_family"   : _ecs.OperatingSystemFamily.LINUX
            }
        )
        
        # Define the IAM policy statement for ssm:GetParameter
        policy_ssm_parameter_access = _iam.PolicyStatement(
            actions     =   ["ssm:GetParameter"],
            effect      =   _iam.Effect.ALLOW,
            resources   =   ["arn:aws:ssm:"+env_region+":"+env_account+":parameter/*"]
        )

        policy_secret_access = _iam.PolicyStatement(
            actions     =   [
                                "secretsmanager:DescribeSecret",
                                "secretsmanager:GetSecretValue"
                            ],
            effect      =   _iam.Effect.ALLOW,
            resources   =   ["arn:aws:secretsmanager:"+env_region+":"+env_account+":secret:*"]
        )

        # Attach the IAM policy to the IAM role associated with the Fargate task
        kitsa_nextjs_fargate_task.add_to_task_role_policy(policy_ssm_parameter_access)
        kitsa_nextjs_fargate_task.add_to_task_role_policy(policy_secret_access)

        # Create a log group with removal policy to avoid issues on cleanup
        kitsa_nextjs_log_group = _logs.LogGroup(
            self,
            f"{project_name}-msf-nextjs-log-group-{stage}",
            log_group_name  =   f"{project_name}-msf-nextjs-log-group-{stage}",
            retention       =   _logs.RetentionDays.ONE_WEEK,
            removal_policy  =   RemovalPolicy.DESTROY  # Clean up log group when stack is destroyed
        )

        # Add container to the fargate task
        container = kitsa_nextjs_fargate_task.add_container(
            f"{project_name}-msf-nextjs-container-{stage}",
            container_name  =   f"{project_name}-msf-nextjs-container-{stage}",
            image           =   _ecs.ContainerImage.from_asset(
                directory   =   './',
                file        =   'cdk_stacks/nextjs/Dockerfile.nextjs'
            ),
            command         =   ["npm", "start"],
            environment     =   { "NODE_ENV": "production",
                                  "PORT": "3000",
                                  "PROJECT_NAME": project_name,
                                  "STAGE": stage,
                                  "REGION": env_region,
                                  "NEXTAUTH_URL": nextauth_url
                                },
            port_mappings   =   [
                                _ecs.PortMapping(
                                    container_port=3000,
                                    host_port=3000,
                                    protocol=_ecs.Protocol.TCP
                                )
                            ],                                
            logging         =   _ecs.LogDriver.aws_logs(
                stream_prefix   =   project_name + '-nextjs-ecs-logs' + stage, 
                log_group       =   kitsa_nextjs_log_group
            )
        )

        # -------------------------------------------------------------
        # Create Target Group for the ALB
        # -------------------------------------------------------------

        # Import the existing ALB using the ARN
        alb = _elbv2.ApplicationLoadBalancer.from_application_load_balancer_attributes(
            self,
            f"{project_name}-pre-cicd-infra-cloudfront-alb-{type}-{stage}",
            load_balancer_arn       =   alb_arn,
            load_balancer_dns_name  =   alb_dns_name,
            security_group_id       =   alb_sg_id  
        )

        # Create a target group for the Fargate service
        target_group = _elbv2.ApplicationTargetGroup(
            self,
            f"{project_name}-pre-cicd-nextjs-alb-tg-{type}-{stage}",
            vpc                             =   kitsa_pre_cicd_infra_vpc,
            port                            =   3000,
            protocol                        =   _elbv2.ApplicationProtocol.HTTP,
            target_type                     =   _elbv2.TargetType.IP,
            health_check                    =   _elbv2.HealthCheck(
                path                        =   '/api/health', 
                interval                    =   Duration.seconds(60),
                timeout                     =   Duration.seconds(30),
                healthy_threshold_count     =   2,
                unhealthy_threshold_count   =   5
            )
        )
        
        # HTTPS Listener
        https_listener = alb.add_listener(
            f"{project_name}-msf-nextjs-alb-https-listener-{type}-{stage}",
            port                = 443,
            certificates        = [_elbv2.ListenerCertificate.from_arn(acm_arn)],
            default_action      =_elbv2.ListenerAction.forward([target_group])
        )


        # Store the new target group ARN in Parameter Store for future reference
        _ssm.StringParameter(
            self, 
            f'{project_name}-msf-nextjs-alb-target-group-arn-{type}-{stage}',
            description     =   f'NextJS ALB Target Group ARN Name for Project: {project_name}, Type: {type}, Stage: {stage}',
            parameter_name  =   f'/{project_name}/{stage}/{type}/nextjs/alb/target_group_arn',
            string_value    =   target_group.target_group_arn,
            tier            =   _ssm.ParameterTier.STANDARD
        )


        # -------------------------------------------------------------
        # Fargate Service
        # -------------------------------------------------------------

        # Create the Fargate service
        fargate_service = _ecs.FargateService(
            self,
            f"{project_name}-msf-nextjs-fargate-service-{stage}",
            cluster             =   kitsa_nextjs_cluster,
            task_definition     =   kitsa_nextjs_fargate_task,
            desired_count       =   2,  # Start with 2 instances
            security_groups     =   [next_js_alb_fargate_security_group],
            assign_public_ip    =   False,
            vpc_subnets         =   _ec2.SubnetSelection(subnet_type=_ec2.SubnetType.PRIVATE_ISOLATED),
            service_name        =   f"{project_name}-msf-nextjs-fargate-service-{stage}",
            # Set deployment configuration to fix minHealthyPercent warning
            min_healthy_percent =   100,
            max_healthy_percent =   200
        )
        
        # Add auto-scaling to the service
        scaling = fargate_service.auto_scale_task_count(
            min_capacity=2,
            max_capacity=10
        )
        
        # Add CPU utilization scaling policy
        scaling.scale_on_cpu_utilization(
            f"{project_name}-msf-nextjs-cpu-scaling-{stage}",
            target_utilization_percent=70,
            scale_in_cooldown=Duration.seconds(300),
            scale_out_cooldown=Duration.seconds(60)
        )
        
        # Register the service with both target groups
        # Use the imported target group for reference
        fargate_service.attach_to_application_target_group(target_group)